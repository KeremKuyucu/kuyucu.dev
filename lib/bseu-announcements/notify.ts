import { sendEmail, escapeHtml } from "@/lib/email";
import type { BseuEnrichedAnnouncement, BseuSourceRow } from "./types";

export const UNIVERSITY_ICON_URL = "https://www.bilecik.edu.tr/dosya/bseu_logo.png";

export function hexColorToInt(hex: string, fallback = 0x2563eb): number {
    const cleaned = hex.trim().replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
        return fallback;
    }
    return parseInt(cleaned, 16);
}

function formatIstanbulTime(timestamp?: string): string {
    const date = timestamp ? new Date(timestamp) : new Date();
    if (Number.isNaN(date.getTime())) {
        return new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
    }
    return date.toLocaleString("tr-TR", {
        timeZone: "Europe/Istanbul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}

async function postDiscordPayload(
    payload: Record<string, unknown>,
): Promise<{ success: boolean; error?: string }> {
    const webhookUrl = (process.env.BSEU_DISCORD_WEBHOOK_URL || "").trim();
    if (!webhookUrl) {
        return {
            success: false,
            error: "BSEU_DISCORD_WEBHOOK_URL ortam değişkeni tanımlı değil.",
        };
    }

    try {
        const res = await fetch(webhookUrl, {
            method: "POST",
            signal: AbortSignal.timeout(5_000),
            headers: {
                "Content-Type": "application/json",
                "User-Agent": "BSEUAnnouncementTracker/3.0",
            },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const errBody = await res.text().catch(() => "");
            return {
                success: false,
                error: `Discord HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 200)}` : ""}`,
            };
        }

        return { success: true };
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err.message : "Discord bağlantı hatası",
        };
    }
}

export async function sendBseuDiscordEmbed(
    ann: BseuEnrichedAnnouncement,
    roleId?: string | null,
): Promise<{ success: boolean; error?: string }> {
    const embed = {
        author: {
            name: `BŞEÜ | ${ann.source_name}`,
            url: ann.source_url,
            icon_url: UNIVERSITY_ICON_URL,
        },
        title: ann.title,
        url: ann.url,
        color: hexColorToInt(ann.color),
        fields: [
            {
                name: "📅 Duyuru Tarihi",
                value: `\`${ann.date || "Belirtilmedi"}\``,
                inline: true,
            },
            {
                name: "🏛️ Birim",
                value: ann.source_name,
                inline: true,
            },
        ],
        footer: {
            text: "Bilecik Şeyh Edebali Üniversitesi Otomasyonu • kuyucu.dev",
        },
        timestamp: new Date().toISOString(),
    };

    const payload: Record<string, unknown> = { embeds: [embed] };
    const cleanRoleId = (roleId || "").trim();
    if (cleanRoleId && /^\d+$/.test(cleanRoleId)) {
        payload.content = `<@&${cleanRoleId}>`;
        payload.allowed_mentions = { roles: [cleanRoleId] };
    }

    return postDiscordPayload(payload);
}

export async function sendBseuDiscordTestEmbed(
    sources: BseuSourceRow[],
): Promise<{ success: boolean; error?: string }> {
    const enabledSources = sources.filter((s) => s.enabled);
    const fields = enabledSources.slice(0, 25).map((source) => {
        const top = source.latest_items?.[0];
        const value = top
            ? `📅 \`${top.date || "-"}\`\n[🔗 ${top.title}](${top.url})`
            : "_Henüz duyuru kaydedilmedi._";
        return {
            name: `📌 ${source.name}`,
            value,
            inline: false,
        };
    });

    const embed = {
        title: "🟢 BŞEÜ Duyuru Takipçisi Aktif (kuyucu.dev)",
        description:
            "Admin paneli üzerinden tetiklenen bağlantı testi başarılı. Yeni duyurular yayımlandığında bildirimler bu kanala iletilecektir.",
        color: 0x10b981,
        fields:
            fields.length > 0
                ? fields
                : [
                      {
                          name: "Durum",
                          value: "_Aktif kaynak bulunamadı._",
                          inline: false,
                      },
                  ],
        footer: {
            text: "Sistem Kontrolü • kuyucu.dev",
        },
        timestamp: new Date().toISOString(),
    };

    return postDiscordPayload({ embeds: [embed] });
}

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

    const greeting = recipientName?.trim()
        ? `Merhaba ${escapeHtml(recipientName.trim())},`
        : "Merhaba,";

    const cardsHtml = announcements
        .map((ann) => {
            const safeColor = /^#[0-9a-fA-F]{6}$/.test(ann.color) ? ann.color : "#2563EB";
            return `
            <div style="border: 1px solid #e5e7eb; border-left: 4px solid ${safeColor}; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px; background-color: #f9fafb;">
                <div style="margin-bottom: 6px;">
                    <span style="display: inline-block; background-color: ${safeColor}; color: #ffffff; font-size: 10px; font-weight: 700; padding: 3px 9px; border-radius: 9999px; letter-spacing: 0.3px;">
                        ${escapeHtml(ann.source_name)}
                    </span>
                    ${
                        ann.date
                            ? `<span style="display: inline-block; margin-left: 6px; background-color: #e5e7eb; color: #374151; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 9999px;">
                        📅 ${escapeHtml(ann.date)}
                    </span>`
                            : ""
                    }
                </div>
                <a href="${escapeHtml(ann.url)}" target="_blank" rel="noopener noreferrer" style="color: #111827; font-size: 14px; font-weight: 700; text-decoration: none; line-height: 1.4;">
                    ${escapeHtml(ann.title)}
                </a>
                <div style="margin-top: 6px;">
                    <a href="${escapeHtml(ann.url)}" target="_blank" rel="noopener noreferrer" style="color: #2563eb; font-size: 12px; font-weight: 600; text-decoration: none;">
                        Duyuruyu Aç →
                    </a>
                </div>
            </div>`;
        })
        .join("");

    const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 28px; background-color: #ffffff; border-radius: 18px; border: 1px solid #e5e7eb;">
        <div style="border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 20px;">
            <div style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; font-size: 11px; font-weight: 800; padding: 4px 12px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
                📢 BŞEÜ Duyuru Bildirimi
            </div>
            <h2 style="color: #111827; margin: 0; font-size: 20px; font-weight: 800;">
                ${announcements.length} yeni duyuru tespit edildi
            </h2>
            <p style="color: #6b7280; font-size: 13px; margin: 6px 0 0 0;">
                ${greeting} Takip ettiğiniz kaynaklarda yeni içerik yayımlandı.
            </p>
        </div>

        <div style="margin-bottom: 20px;">
            ${cardsHtml}
        </div>

        <div style="text-align: center; margin: 24px 0 18px 0;">
            <a href="https://kuyucu.dev/admin?tab=bseu-announcements" style="display: inline-block; background-color: #1d4ed8; color: #ffffff; text-decoration: none; padding: 11px 26px; border-radius: 9999px; font-weight: 700; font-size: 13px;">
                Yönetim Panelinde Görüntüle
            </a>
        </div>

        <div style="border-top: 1px solid #f3f4f6; padding-top: 14px; text-align: center; color: #9ca3af; font-size: 11px;">
            <span>BŞEÜ Duyuru Takipçisi • kuyucu.dev</span> • <span>${escapeHtml(formattedNow)}</span>
        </div>
    </div>
    `;

    const textLines = [
        recipientName?.trim() ? `Merhaba ${recipientName.trim()},` : "Merhaba,",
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
    const greeting = recipientName?.trim()
        ? `Merhaba ${escapeHtml(recipientName.trim())},`
        : "Merhaba,";

    const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background-color: #ffffff; border-radius: 18px; border: 1px solid #e5e7eb;">
        <div style="border-bottom: 2px solid #10b981; padding-bottom: 14px; margin-bottom: 18px;">
            <div style="display: inline-block; background-color: #ecfdf5; color: #047857; font-size: 11px; font-weight: 800; padding: 4px 12px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
                ✅ Test Bildirimi
            </div>
            <h2 style="color: #111827; margin: 0; font-size: 20px; font-weight: 800;">
                BŞEÜ Duyuru Takipçisi E-Posta Doğrulaması
            </h2>
        </div>

        <p style="color: #374151; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
            ${greeting} bu e-posta <strong>kuyucu.dev</strong> yönetim panelindeki dinamik duyuru alıcı listesinden test amacıyla gönderilmiştir.
        </p>

        <p style="color: #6b7280; font-size: 13px; line-height: 1.5; margin: 0 0 20px 0;">
            Bu adresi alıcı listesinde aktif bıraktığınız sürece seçili BŞEÜ birimlerinde yeni duyuru yayımlandığında özet bildirim alacaksınız.
        </p>

        <div style="border-top: 1px solid #f3f4f6; padding-top: 14px; text-align: center; color: #9ca3af; font-size: 11px;">
            <span>BŞEÜ Duyuru Takipçisi • kuyucu.dev</span> • <span>${escapeHtml(formattedNow)}</span>
        </div>
    </div>
    `;

    return sendEmail({
        to,
        subject: "✅ [BŞEÜ Duyuru Takipçisi] Test E-Postası",
        html,
        text: `${recipientName?.trim() ? `Merhaba ${recipientName.trim()},` : "Merhaba,"}\n\nBu e-posta kuyucu.dev BŞEÜ Duyuru Takipçisi test bildirimi olarak gönderildi.\nTarih: ${formattedNow}`,
    });
}
