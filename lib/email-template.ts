// ============================================================================
// 🎨 ORTAK E-POSTA ŞABLONU
// ============================================================================
// E-posta istemcileri <style> ve CSS değişkenlerini güvenilir biçimde desteklemez;
// bu yüzden bütün stiller satır içidir. Renkler app/globals.css'teki açık temadan gelir.
//
// "Html" ile biten alanlar olduğu gibi basılır ve çağıran tarafından escape edilmelidir.
// Diğer bütün alanlar düz metindir, burada escape edilir.

import { escapeHtml } from "@/lib/email";

const FONT =
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export const EMAIL_COLORS = {
    text: "#17201b",
    muted: "#435048",
    border: "#bcc7be",
    brand: "#1d6650",
    danger: "#b3261e",
};

export type EmailTone = "brand" | "danger";

/** Başlık, içerik ve alt bilgiden oluşan tam e-posta belgesi */
export function renderEmail({
    title,
    intro,
    contentHtml = "",
    footer,
    tone = "brand",
}: {
    title: string;
    intro?: string;
    contentHtml?: string;
    footer: string;
    tone?: EmailTone;
}): string {
    const titleColor = tone === "danger" ? EMAIL_COLORS.danger : EMAIL_COLORS.text;
    return `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff;">
    <div style="font-family: ${FONT}; max-width: 560px; margin: 0 auto; padding: 24px 16px; color: ${EMAIL_COLORS.text};">
        <div style="border-top: 4px solid ${EMAIL_COLORS[tone]}; padding-top: 18px; margin-bottom: 20px;">
            <h1 style="margin: 0; font-size: 22px; line-height: 1.3; font-weight: 700; color: ${titleColor}; overflow-wrap: anywhere;">${escapeHtml(title)}</h1>
            ${intro ? `<p style="margin: 6px 0 0 0; font-size: 14px; line-height: 1.5; color: ${EMAIL_COLORS.muted};">${escapeHtml(intro)}</p>` : ""}
        </div>
        ${contentHtml}
        <p style="margin: 24px 0 0 0; font-size: 12px; line-height: 1.5; color: ${EMAIL_COLORS.muted};">${escapeHtml(footer)}</p>
    </div>
</body>
</html>`;
}

/** Çerçeveli kutu; accentColor verilirse sol kenarı o renkte çizilir */
export function emailCard(contentHtml: string, accentColor?: string): string {
    const accent = accentColor ? ` border-left: 4px solid ${accentColor};` : "";
    return `
        <div style="border: 1px solid ${EMAIL_COLORS.border};${accent} border-radius: 12px; padding: 16px; margin-bottom: 16px;">
            ${contentHtml}
        </div>`;
}

export function emailHeading(text: string): string {
    return `<h2 style="margin: 0 0 6px 0; font-size: 18px; line-height: 1.35; font-weight: 700; color: ${EMAIL_COLORS.text}; overflow-wrap: anywhere;">${escapeHtml(text)}</h2>`;
}

/** Düz metin paragrafı; satır sonları korunur */
export function emailText(text: string): string {
    const html = escapeHtml(text).replace(/\r\n|\r|\n/g, "<br />");
    return `<p style="margin: 0 0 14px 0; font-size: 14px; line-height: 1.6; color: ${EMAIL_COLORS.text}; overflow-wrap: anywhere;">${html}</p>`;
}

export function emailLink(href: string, label: string): string {
    return `<a href="${escapeHtml(href)}" style="color: ${EMAIL_COLORS.brand}; font-weight: 600; overflow-wrap: anywhere;">${escapeHtml(label)}</a>`;
}

/** Etiket–değer satırları; dar ekranda da sığması için yalnızca iki sütun */
export function emailDetails(rows: { label: string; valueHtml: string }[]): string {
    const rowsHtml = rows
        .map(
            ({ label, valueHtml }) => `
            <tr>
                <td width="90" style="padding: 5px 12px 5px 0; width: 90px; vertical-align: top; color: ${EMAIL_COLORS.muted};">${escapeHtml(label)}</td>
                <td style="padding: 5px 0; vertical-align: top; color: ${EMAIL_COLORS.text}; word-break: break-word; overflow-wrap: anywhere;">${valueHtml}</td>
            </tr>`,
        )
        .join("");
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse; font-size: 14px; line-height: 1.5;">${rowsHtml}</table>`;
}

/**
 * Düz renkli buton. Klasik Outlook <a> üzerindeki padding'i ve CSS gradyanını
 * yok saydığı için renk ve boşluk tablo hücresinden de verilir.
 */
export function emailButton(href: string, label: string, tone: EmailTone = "brand"): string {
    const color = EMAIL_COLORS[tone];
    return `
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top: 12px;">
            <tr>
                <td bgcolor="${color}" style="background-color: ${color}; border-radius: 8px; mso-padding-alt: 11px 22px;">
                    <a href="${escapeHtml(href)}" style="display: inline-block; padding: 11px 22px; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 700;">${escapeHtml(label)}</a>
                </td>
            </tr>
        </table>`;
}
