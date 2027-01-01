import { sendEmail, escapeHtml, formatIstanbulTime } from "@/lib/email";
import {
    EMAIL_COLORS,
    emailButton,
    emailCard,
    emailLink,
    emailText,
    renderEmail,
} from "@/lib/email-template";
import type { BseuEnrichedAnnouncement } from "./types";

export async function sendBseuAnnouncementEmail(params: {
    to: string;
    recipientName?: string;
    announcements: BseuEnrichedAnnouncement[];
}): Promise<{ success: boolean; error?: string }> {
    const { to, recipientName, announcements } = params;
    if (announcements.length === 0) {
        return { success: true };
    }

    const formattedNow = formatIstanbulTime();
    const subject =
        announcements.length === 1
            ? `📢 [BŞEÜ] ${announcements[0].source_name}: ${announcements[0].title.slice(0, 72)}`
            : `📢 [BŞEÜ] ${announcements.length} Yeni Duyuru Yayımlandı`;

    const greeting = recipientName?.trim() ? `Merhaba ${recipientName.trim()},` : "Merhaba,";

    const cardsHtml = announcements
        .map((ann) => {
            const color = /^#[0-9a-fA-F]{6}$/.test(ann.color) ? ann.color : EMAIL_COLORS.brand;
            const source = [ann.source_name, ann.date].filter(Boolean).join(" • ");
            return emailCard(
                `<p style="margin: 0 0 4px 0; font-size: 12px; color: ${EMAIL_COLORS.muted};">${escapeHtml(source)}</p>
            <p style="margin: 0 0 8px 0; font-size: 15px; line-height: 1.4; font-weight: 700;">
                <a href="${escapeHtml(ann.url)}" style="color: ${EMAIL_COLORS.text}; text-decoration: none;">${escapeHtml(ann.title)}</a>
            </p>
            <p style="margin: 0; font-size: 13px;">${emailLink(ann.url, "Duyuruyu aç")}</p>`,
                color,
            );
        })
        .join("");

    const html = renderEmail({
        title: `${announcements.length} yeni BŞEÜ duyurusu`,
        intro: `${greeting} takip ettiğiniz kaynaklarda yeni içerik yayımlandı.`,
        contentHtml:
            cardsHtml +
            emailButton(
                "https://kuyucu.dev/admin?tab=bseu-announcements",
                "Yönetim panelinde görüntüle",
            ),
        footer: `BŞEÜ duyuru takipçisi, kuyucu.dev • ${formattedNow}`,
    });

    const textLines = [
        greeting,
        "",
        `${announcements.length} yeni BŞEÜ duyurusu tespit edildi:`,
        "",
        ...announcements.flatMap((a) => [
            `- [${a.source_name}${a.date ? ` | ${a.date}` : ""}] ${a.title}`,
            `  ${a.url}`,
        ]),
        "",
        `Tarih: ${formattedNow}`,
        "Panel: https://kuyucu.dev/admin?tab=bseu-announcements",
    ];

    return sendEmail({
        to,
        subject,
        html,
        text: textLines.join("\n"),
    });
}

export async function sendBseuTestEmail(
    to: string,
    recipientName?: string,
): Promise<{ success: boolean; error?: string }> {
    const formattedNow = formatIstanbulTime();
    const greeting = recipientName?.trim() ? `Merhaba ${recipientName.trim()},` : "Merhaba,";

    const html = renderEmail({
        title: "BŞEÜ duyuru takipçisi: test e-postası",
        contentHtml:
            emailText(
                `${greeting} bu e-posta kuyucu.dev yönetim panelindeki duyuru alıcı listesinden test amacıyla gönderildi.`,
            ) +
            emailText(
                "Adresiniz alıcı listesinde aktif kaldığı sürece, seçili BŞEÜ birimleri yeni duyuru yayımladığında özet bildirim alırsınız.",
            ),
        footer: `BŞEÜ duyuru takipçisi, kuyucu.dev • ${formattedNow}`,
    });

    return sendEmail({
        to,
        subject: "✅ [BŞEÜ Duyuru Takipçisi] Test E-Postası",
        html,
        text: `${greeting}\n\nBu e-posta kuyucu.dev BŞEÜ Duyuru Takipçisi test bildirimi olarak gönderildi.\nTarih: ${formattedNow}`,
    });
}
