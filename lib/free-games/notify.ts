import { escapeHtml, sendEmail, type SendEmailResult } from "@/lib/email";
import { STORES, type FreeGame } from "./feed";

const EMAIL_TIMEOUT_MS = 10_000;

function formatEndDate(iso: string): string {
    return new Date(iso).toLocaleString("tr-TR", {
        timeZone: "Europe/Istanbul",
        day: "numeric",
        month: "long",
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function wrapHtml(content: string): string {
    return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background-color: #ffffff; color: #111827;">
        ${content}
        <p style="margin: 20px 0 0 0; color: #6b7280; font-size: 12px;">Ücretsiz oyun takipçisi, kuyucu.dev</p>
    </div>`;
}

export function sendFreeGamesEmail(games: FreeGame[]): Promise<SendEmailResult> {
    const subject =
        games.length === 1
            ? `🎮 Ücretsiz: ${games[0].title} (${STORES[games[0].store].name})`
            : `🎮 ${games.length} ücretsiz oyun: ${games.map((g) => g.title).join(", ")}`;

    const cards = games.map((game) => {
        const storeName = STORES[game.store].name;
        const url = escapeHtml(game.url);
        const image = game.imageUrl
            ? `<a href="${url}"><img src="${escapeHtml(game.imageUrl)}" alt="" width="510" style="display: block; width: 100%; height: auto; border-radius: 8px; margin-bottom: 14px;" /></a>`
            : "";
        const price = game.price
            ? `<span style="text-decoration: line-through; color: #6b7280;">${escapeHtml(game.price)}</span> `
            : "";
        const endsAt = game.endsAt
            ? `<p style="margin: 0 0 14px 0; font-size: 14px; color: #374151;">Son gün: ${escapeHtml(formatEndDate(game.endsAt))}</p>`
            : "";
        return `
        <div style="border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 16px;">
            ${image}
            <h2 style="margin: 0 0 6px 0; font-size: 20px;">${escapeHtml(game.title)}</h2>
            <p style="margin: 0 0 6px 0; font-size: 14px;">${price}<strong>Ücretsiz</strong>, ${escapeHtml(storeName)}</p>
            ${endsAt}
            <a href="${url}" style="display: inline-block; background-color: #1d4ed8; color: #ffffff; text-decoration: none; padding: 11px 22px; border-radius: 8px; font-weight: 700; font-size: 14px;">Oyunu al</a>
        </div>`;
    });

    const text = games
        .map((game) =>
            [
                `${game.title} (${STORES[game.store].name})`,
                game.endsAt ? `Son gün: ${formatEndDate(game.endsAt)}` : null,
                game.url,
            ]
                .filter(Boolean)
                .join("\n"),
        )
        .join("\n\n");

    return sendEmail({
        subject,
        html: wrapHtml(cards.join("")),
        text,
        timeoutMs: EMAIL_TIMEOUT_MS,
    });
}

export function sendSilenceEmail(days: number): Promise<SendEmailResult> {
    const message = `${days} gündür Epic'ten yeni ücretsiz oyun gelmedi. Epic her hafta oyun verdiği için feed bozulmuş olabilir. Şimdilik mağazaya elle bak.`;
    const storeUrl = STORES.epic.fallbackUrl;
    return sendEmail({
        subject: "⚠️ Ücretsiz oyun takibi susmuş olabilir",
        html: wrapHtml(
            `<p style="margin: 0 0 14px 0; font-size: 15px; line-height: 1.5;">${escapeHtml(message)}</p>
            <a href="${storeUrl}">Epic'in ücretsiz oyunları</a><br />
            <a href="${STORES.epic.feedUrl}">Feed</a>`,
        ),
        text: `${message}\n\n${storeUrl}\n${STORES.epic.feedUrl}`,
        timeoutMs: EMAIL_TIMEOUT_MS,
    });
}
