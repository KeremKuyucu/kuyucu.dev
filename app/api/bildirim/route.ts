import { NextRequest, NextResponse } from "next/server";
import { verifyCronSecret } from "@/lib/cron-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";

// Sends a short text notification to one fixed Discord channel.
// The body is the message itself (text/plain). The caller cannot choose the target.
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_IP = 20;
const MAX_SENDS_PER_WINDOW = 10;
const MAX_BODY_BYTES = 8 * 1024;
const MAX_MESSAGE_LENGTH = 1900; // Discord rejects content over 2000 characters

function reply(status: number, error?: string, retryAfter?: number) {
    return NextResponse.json(error ? { error } : { success: true }, {
        status,
        headers: retryAfter ? { "Retry-After": String(retryAfter) } : undefined,
    });
}

async function readTextWithLimit(request: NextRequest, maxBytes: number): Promise<string | null> {
    if (!request.body) return "";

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

    return Buffer.concat(chunks).toString("utf8");
}

export async function POST(request: NextRequest) {
    // Before the token check, so that guessing the token is limited too.
    const perIp = checkRateLimit(`bildirim_ip_${getClientIp(request)}`, MAX_REQUESTS_PER_IP, WINDOW_MS);
    if (!perIp.allowed) return reply(429, "Too many requests.", perIp.retryAfter);

    if (!verifyCronSecret(request.headers.get("authorization"), process.env.NOTIFY_TOKEN)) {
        return reply(401, "Unauthorized.");
    }

    const webhookUrl = (process.env.NOTIFY_DISCORD_WEBHOOK_URL || "").trim();
    if (!webhookUrl) return reply(503, "NOTIFY_DISCORD_WEBHOOK_URL is not set.");

    const body = await readTextWithLimit(request, MAX_BODY_BYTES).catch(() => undefined);
    if (body === undefined) return reply(400, "Could not read the body.");
    if (body === null) return reply(413, "Message is too large.");

    const message = body.trim();
    if (!message) return reply(400, "Message is empty.");

    const global = checkRateLimit("bildirim_send", MAX_SENDS_PER_WINDOW, WINDOW_MS);
    if (!global.allowed) return reply(429, "Too many messages.", global.retryAfter);

    // Do not cut an emoji in half: drop a high surrogate left at the end.
    const content =
        message.length > MAX_MESSAGE_LENGTH
            ? `${message.slice(0, MAX_MESSAGE_LENGTH).replace(/[\uD800-\uDBFF]$/, "")}...`
            : message;

    try {
        // wait=true makes Discord report a message it could not save.
        const target = new URL(webhookUrl);
        target.searchParams.set("wait", "true");

        const res = await fetch(target, {
            method: "POST",
            signal: AbortSignal.timeout(5_000),
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
        });
        if (res.status === 429) {
            const retryAfter = Math.ceil(Number(res.headers.get("retry-after"))) || 60;
            return reply(429, "Discord rate limit.", retryAfter);
        }
        if (!res.ok) return reply(502, `Discord returned HTTP ${res.status}.`);
    } catch {
        // The error text can contain the webhook URL, so it is neither returned nor logged.
        return reply(504, "No answer from Discord; the message may have been delivered.");
    }

    return reply(200);
}
