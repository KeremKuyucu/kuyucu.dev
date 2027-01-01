// ============================================================================
// 📧 GENEL RESEND E-POSTA GÖNDERİM SERVİSİ
// ============================================================================

import { neverConnected } from "@/lib/fetch-errors";

export interface SendEmailOptions {
    to?: string | string[];
    subject: string;
    html: string;
    text?: string;
    replyTo?: string;
    attachments?: { filename: string; content: Buffer }[];
    timeoutMs?: number;
}

export interface SendEmailResult {
    success: boolean;
    data?: unknown;
    error?: string;
    /**
     * Başarısızlığın türü. "unknown": yanıt alınamadı, e-posta gitmiş olabilir.
     * Diğerlerinde e-posta kesin gitmemiştir.
     */
    failure?: "config" | "rejected" | "unreachable" | "unknown";
    /** "rejected" ise Resend'in döndüğü HTTP kodu */
    status?: number;
}

const FROM_EMAIL = "Kuyucu İletişim <noreply@kuyucu.dev>";

/**
 * HTML karakterlerini ve öznitelik tırnaklarını güvenli hale getirir
 */
export function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/**
 * Verilen zamanı (yoksa şu anı) Türkiye saatiyle yazar
 */
export function formatIstanbulTime(timestamp?: string, withSeconds = false): string {
    const parsed = timestamp ? new Date(timestamp) : new Date();
    const date = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
    return date.toLocaleString("tr-TR", {
        timeZone: "Europe/Istanbul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        ...(withSeconds && { second: "2-digit" }),
    });
}

/**
 * Resend API üzerinden e-posta gönderir
 */
export async function sendEmail({
    to,
    subject,
    html,
    text,
    replyTo,
    attachments,
    timeoutMs = 4_000,
}: SendEmailOptions): Promise<SendEmailResult> {
    const resendApiKey = (process.env.RESEND_API_KEY || "").trim();
    const defaultTo = (process.env.NOTIFICATION_TO_EMAIL || "").trim();

    const recipients = to ? (Array.isArray(to) ? to : [to]) : defaultTo ? [defaultTo] : [];

    if (!resendApiKey) {
        console.warn("[email] RESEND_API_KEY tanımlanmamış. E-posta gönderilemedi.");
        return { success: false, error: "Resend API anahtarı bulunamadı", failure: "config" };
    }

    if (recipients.length === 0) {
        console.warn("[email] Alıcı e-posta adresi (NOTIFICATION_TO_EMAIL) tanımlanmamış.");
        return { success: false, error: "Alıcı adresi bulunamadı", failure: "config" };
    }

    try {
        const payload: Record<string, unknown> = {
            from: FROM_EMAIL,
            to: recipients,
            subject,
            html,
        };

        if (replyTo) {
            payload.reply_to = replyTo;
        }

        if (text) {
            payload.text = text;
        }

        if (attachments?.length) {
            payload.attachments = attachments.map(({ filename, content }) => ({
                filename,
                content: content.toString("base64"),
            }));
        }

        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            signal: AbortSignal.timeout(timeoutMs),
            headers: {
                Authorization: `Bearer ${resendApiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const errText = await res.text();
            console.error("[email] Resend API hatası:", res.status, errText);
            return {
                success: false,
                error: `Resend HTTP ${res.status}:${errText}`,
                failure: "rejected",
                status: res.status,
            };
        }

        const data = await res.json();
        console.log("✅ [email] E-posta başarıyla gönderildi:", subject);
        return { success: true, data };
    } catch (err) {
        console.error("[email] Gönderim hatası:", err);
        return {
            success: false,
            error: err instanceof Error ? err.message : "Bilinmeyen gönderim hatası",
            failure: neverConnected(err) ? "unreachable" : "unknown",
        };
    }
}