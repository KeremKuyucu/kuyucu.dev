import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { escapeHtml, formatIstanbulTime, sendEmail } from "@/lib/email";
import {
    emailButton,
    emailCard,
    emailDetails,
    emailLink,
    emailText,
    renderEmail,
} from "@/lib/email-template";
import { checkRateLimit, getClientIp, isLocalhostIp } from "@/lib/rate-limiter";
import { readJsonBodyWithLimit } from "@/lib/public-api";

// Max 3 contact messages per IP within 5 minutes
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 3;
const MAX_BODY_BYTES = 16 * 1024; // 16 KB
const EMAIL_REGEX = /^[^\s@?,;&<>"']+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function sanitizeHeaderValue(text: string): string {
    let out = "";
    for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i);
        out += code < 32 || code === 127 ? " " : text[i];
    }
    return out.replace(/\s+/g, " ").trim();
}

export async function POST(request: NextRequest) {
    try {
        // 1. Extract client IP directly from server/proxy headers
        const ipAddress = getClientIp(request);
        const userAgent = (request.headers.get("user-agent") || "unknown").slice(0, 500);

        // 2. Rate limiting check (never exempt "unknown"; only exempt localhost in local dev)
        const isDevLocalhost =
            process.env.NODE_ENV === "development" && isLocalhostIp(ipAddress);

        if (!isDevLocalhost) {
            const rateResult = checkRateLimit(
                `contact_api_${ipAddress}`,
                MAX_REQUESTS_PER_WINDOW,
                RATE_LIMIT_WINDOW_MS
            );

            if (!rateResult.allowed) {
                return NextResponse.json(
                    { error: "Çok fazla istek gönderdiniz. Lütfen birkaç dakika sonra tekrar deneyin." },
                    {
                        status: 429,
                        headers: {
                            "Retry-After": rateResult.retryAfter.toString(),
                            "X-RateLimit-Limit": rateResult.limit.toString(),
                            "X-RateLimit-Remaining": "0",
                            "X-RateLimit-Reset": rateResult.resetAt.toString(),
                        },
                    }
                );
            }
        }

        // 3. Enforce body size limit and parse JSON safely
        const bodyResult = await readJsonBodyWithLimit(request, MAX_BODY_BYTES);
        if (!bodyResult.ok) {
            return NextResponse.json(
                { error: bodyResult.status === 413 ? "İstek boyutu çok büyük." : "Geçersiz istek formatı." },
                { status: bodyResult.status }
            );
        }

        const { name, email, subject, message, website_url } = bodyResult.data;

        // 4. Honeypot check: If the hidden honeypot field is filled, it's an automated bot
        if (website_url !== undefined && website_url !== null && String(website_url).trim().length > 0) {
            // Silently drop and pretend success to mislead spam bots
            return NextResponse.json({ success: true, message: "Mesajınız başarıyla gönderildi!" });
        }

        // 5. Validation
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof subject !== "string" ||
            typeof message !== "string"
        ) {
            return NextResponse.json(
                { error: "Lütfen tüm alanları doldurun." },
                { status: 400 }
            );
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim();
        const cleanSubject = subject.trim();
        const cleanMessage = message.trim();

        if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
            return NextResponse.json(
                { error: "Lütfen tüm alanları doldurun." },
                { status: 400 }
            );
        }

        if (!EMAIL_REGEX.test(cleanEmail)) {
            return NextResponse.json(
                { error: "Lütfen geçerli bir e-posta adresi girin." },
                { status: 400 }
            );
        }

        if (
            cleanName.length > 100 ||
            cleanEmail.length > 200 ||
            cleanSubject.length > 200 ||
            cleanMessage.length > 5000
        ) {
            return NextResponse.json(
                { error: "Giriş alanları çok uzun." },
                { status: 400 }
            );
        }

        // 6. Save to Supabase
        const { error: insertError } = await createAdminClient().from("contact_messages").insert({
            name: cleanName,
            email: cleanEmail,
            subject: cleanSubject,
            message: cleanMessage,
            user_agent: userAgent,
            ip_address: ipAddress,
            timestamp: Date.now(),
        });

        if (insertError) {
            console.error("Supabase contact_messages insert error:", insertError);
            throw insertError;
        }

        // 7. Notifications
        // --- Option A: Resend Email Notification (Direct to Proton Mail / Inbox) ---
        try {
            const safeMailtoEmail = encodeURIComponent(cleanEmail);
            const emailHtml = renderEmail({
                title: "Yeni iletişim mesajı",
                intro: "kuyucu.dev iletişim formundan gönderildi.",
                contentHtml:
                    emailDetails([
                        { label: "Gönderen", valueHtml: `<strong>${escapeHtml(cleanName)}</strong>` },
                        { label: "E-posta", valueHtml: emailLink(`mailto:${safeMailtoEmail}`, cleanEmail) },
                        { label: "Konu", valueHtml: escapeHtml(cleanSubject) },
                        { label: "IP adresi", valueHtml: escapeHtml(ipAddress) },
                        { label: "Cihaz", valueHtml: escapeHtml(userAgent.slice(0, 100)) },
                    ]) +
                    `<div style="height: 16px; line-height: 16px;">&nbsp;</div>` +
                    emailCard(emailText(cleanMessage)) +
                    emailButton(
                        `mailto:${safeMailtoEmail}?subject=Re:%20${encodeURIComponent(cleanSubject)}`,
                        "Yanıtla",
                    ),
                footer: `İletişim formu, kuyucu.dev • ${formatIstanbulTime()}`,
            });

            const safeHeaderSubject = sanitizeHeaderValue(cleanSubject);
            const safeHeaderName = sanitizeHeaderValue(cleanName);

            const emailRes = await sendEmail({
                replyTo: sanitizeHeaderValue(cleanEmail),
                subject: `📨 Yeni İletişim Mesajı: ${safeHeaderSubject} (${safeHeaderName})`,
                html: emailHtml,
            });

            if (!emailRes.success) {
                console.error("Resend notification failed:", emailRes.error);
            }
        } catch (resendErr) {
            console.error("Resend notification error:", resendErr);
        }

        return NextResponse.json({ success: true, message: "Mesajınız başarıyla gönderildi!" });
    } catch (error) {
        console.error("Contact form error:", error);
        return NextResponse.json(
            { error: "Bir hata oluştu. Lütfen tekrar deneyin." },
            { status: 500 }
        );
    }
}
