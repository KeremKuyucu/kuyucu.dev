import { NextRequest, NextResponse } from "next/server";
import { verifyCronSecret } from "@/lib/cron-auth";
import { sendEmail } from "@/lib/email";
import { emailText, renderEmail } from "@/lib/email-template";
import { fetchErrorCode, neverConnected } from "@/lib/fetch-errors";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";

// Sends a text notification to one fixed Discord channel, or with ?kanal=eposta to one
// fixed email address (NOTIFICATION_TO_EMAIL). The body is the message itself (text/plain);
// in an email its first line is the subject. To attach a file, send multipart/form-data
// with "mesaj" and "dosya" fields instead. The caller cannot choose the target.
export const maxDuration = 30;

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_IP = 20;
const CHANNELS = {
    discord: { maxMessageBytes: 8 * 1024, maxSendsPerWindow: 10, send: sendToDiscord },
    eposta: { maxMessageBytes: 64 * 1024, maxSendsPerWindow: 5, send: sendToEmail },
};
const MAX_MESSAGE_LENGTH = 1900; // Discord rejects content over 2000 characters
const MAX_SUBJECT_LENGTH = 150;
// Vercel rejects requests over 4.5 MB before they get here.
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const MAX_MULTIPART_BYTES = MAX_FILE_BYTES + 128 * 1024;
const FILE_TIMEOUT_MS = 20_000;
const EMAIL_TIMEOUT_MS = 10_000;

function reply(status: number, error?: string, retryAfter?: number) {
    return NextResponse.json(error ? { error } : { success: true }, {
        status,
        headers: retryAfter ? { "Retry-After": String(retryAfter) } : undefined,
    });
}

async function readWithLimit(request: NextRequest, maxBytes: number): Promise<Buffer | null> {
    if (!request.body) return Buffer.alloc(0);

    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
            await reader.cancel().catch(() => undefined);
            return null;
        }
        chunks.push(value);
    }

    return Buffer.concat(chunks);
}

async function parseMultipart(body: Buffer, contentType: string) {
    const form = await new Response(new Uint8Array(body), {
        headers: { "Content-Type": contentType },
    }).formData();
    const message = form.get("mesaj") ?? "";
    const file = form.get("dosya");
    if (typeof message !== "string" || typeof file === "string") throw new Error("Wrong field type");
    return { message, file };
}

function safeFileName(name: string): string {
    // Keep the end of a long name, so that the extension survives.
    return [...name.replace(/[\u0000-\u001f\u007f\\/]/g, "_")].slice(-100).join("") || "dosya";
}

// Do not cut an emoji in half: drop a high surrogate left at the end.
function truncate(text: string, maxLength: number): string {
    return text.length > maxLength
        ? `${text.slice(0, maxLength).replace(/[\uD800-\uDBFF]$/, "")}...`
        : text;
}

async function sendToDiscord(message: string, file: File | null) {
    const webhookUrl = (process.env.NOTIFY_DISCORD_WEBHOOK_URL || "").trim();
    if (!webhookUrl) return reply(503, "NOTIFY_DISCORD_WEBHOOK_URL is not set.");
    if (!URL.canParse(webhookUrl)) return reply(503, "NOTIFY_DISCORD_WEBHOOK_URL is not a valid URL.");

    // wait=true makes Discord report a message it could not save.
    const target = new URL(webhookUrl);
    target.searchParams.set("wait", "true");
    const content = truncate(message, MAX_MESSAGE_LENGTH);
    const payload = JSON.stringify({ content, allowed_mentions: { parse: [] } });

    let body: string | FormData = payload;
    if (file) {
        body = new FormData();
        body.append("payload_json", payload);
        body.append("files[0]", file, safeFileName(file.name));
    }

    try {
        const res = await fetch(target, {
            method: "POST",
            signal: AbortSignal.timeout(file ? FILE_TIMEOUT_MS : 5_000),
            // For a file, fetch sets the multipart header with its boundary.
            headers: file ? undefined : { "Content-Type": "application/json" },
            body,
        });
        if (res.status === 429) {
            const retryAfter = Math.ceil(Number(res.headers.get("retry-after"))) || 60;
            return reply(429, "Discord rate limit.", retryAfter);
        }
        if (!res.ok) {
            console.error("[bildirim] Discord HTTP", res.status);
            return reply(502, `Discord returned HTTP ${res.status}.`);
        }
    } catch (err) {
        // The error text can contain the webhook URL, so only its code is logged.
        console.error("[bildirim] Discord request failed:", fetchErrorCode(err));
        if (neverConnected(err)) return reply(502, "Could not connect to Discord.");
        return reply(504, "No answer from Discord; the message may have been delivered.");
    }

    if (content !== message) return NextResponse.json({ success: true, truncated: true });
    return reply(200);
}

async function sendToEmail(message: string, file: File | null) {
    const [firstLine, ...rest] = message.split(/\r\n|\r|\n/);
    const subject = truncate(firstLine.trim(), MAX_SUBJECT_LENGTH);
    // Keep the whole message when the subject alone would lose part of it.
    const text = (subject === firstLine.trim() && rest.join("\n").trim()) || message;

    // sendEmail logs its own errors; they can contain the address, so they are not returned.
    const result = await sendEmail({
        subject,
        text,
        html: renderEmail({
            title: subject,
            // A one-line message is already shown in full as the title.
            contentHtml: text === subject ? "" : emailText(text),
            footer: "Bildirim servisi, kuyucu.dev",
        }),
        timeoutMs: file ? FILE_TIMEOUT_MS : EMAIL_TIMEOUT_MS,
        ...(file && {
            attachments: [
                { filename: safeFileName(file.name), content: Buffer.from(await file.arrayBuffer()) },
            ],
        }),
    });
    if (result.success) return reply(200);

    switch (result.failure) {
        case "config":
            return reply(503, "RESEND_API_KEY or NOTIFICATION_TO_EMAIL is not set.");
        case "rejected":
            if (result.status === 429) return reply(429, "Resend rate limit.", 60);
            return reply(502, `Resend returned HTTP ${result.status}.`);
        case "unreachable":
            return reply(502, "Could not connect to Resend.");
        default:
            return reply(504, "No answer from Resend; the email may have been delivered.");
    }
}

export async function POST(request: NextRequest) {
    // Before the token check, so that guessing the token is limited too.
    const perIp = checkRateLimit(`bildirim_ip_${getClientIp(request)}`, MAX_REQUESTS_PER_IP, WINDOW_MS);
    if (!perIp.allowed) return reply(429, "Too many requests.", perIp.retryAfter);

    if (!verifyCronSecret(request.headers.get("authorization"), process.env.NOTIFY_TOKEN)) {
        return reply(401, "Unauthorized.");
    }

    const name = request.nextUrl.searchParams.get("kanal") ?? "discord";
    if (name !== "discord" && name !== "eposta") {
        return reply(400, "Unknown kanal; use discord or eposta.");
    }
    const channel = CHANNELS[name];

    const contentType = request.headers.get("content-type") ?? "";
    const isMultipart = /^multipart\/form-data\b/i.test(contentType);

    const body = await readWithLimit(
        request,
        isMultipart ? MAX_MULTIPART_BYTES : channel.maxMessageBytes
    ).catch(() => undefined);
    if (body === undefined) return reply(400, "Could not read the body.");
    if (body === null) return reply(413, `${isMultipart ? "File" : "Message"} is too large.`);

    const input = isMultipart
        ? await parseMultipart(body, contentType).catch(() => null)
        : { message: body.toString("utf8"), file: null };
    if (!input) return reply(400, "Could not read the form; use the mesaj and dosya fields.");

    const { file } = input;
    if (file && file.size === 0) return reply(400, "File is empty.");
    if (file && file.size > MAX_FILE_BYTES) return reply(413, "File is too large.");
    if (Buffer.byteLength(input.message) > channel.maxMessageBytes) {
        return reply(413, "Message is too large.");
    }

    const message = input.message.trim() || (file ? safeFileName(file.name) : "");
    if (!message) return reply(400, "Message is empty.");

    const sends = checkRateLimit(`bildirim_send_${name}`, channel.maxSendsPerWindow, WINDOW_MS);
    if (!sends.allowed) return reply(429, "Too many messages.", sends.retryAfter);

    return channel.send(message, file);
}
