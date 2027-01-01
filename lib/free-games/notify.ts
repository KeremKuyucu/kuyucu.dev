import { escapeHtml, sendEmail, type SendEmailResult } from "@/lib/email";
import {
    EMAIL_COLORS,
    emailButton,
    emailCard,
    emailHeading,
    emailLink,
    emailText,
    renderEmail,
} from "@/lib/email-template";
import { STORES, type FreeGame } from "./feed";

const EMAIL_TIMEOUT_MS = 10_000;
const FOOTER = "Ücretsiz oyun takipçisi, kuyucu.dev";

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

export function sendFreeGamesEmail(games: FreeGame[]): Promise<SendEmailResult> {
    const subject =
        games.length === 1
            ? `🎮 Ücretsiz: ${games[0].title} (${STORES[games[0].store].name})`
            : `🎮 ${games.length} ücretsiz oyun: ${games.map((g) => g.title).join(", ")}`;

    const cards = games.map((game) => {
        const storeName = STORES[game.store].name;
        const image = game.imageUrl
            ? `<a href="${escapeHtml(game.url)}"><img src="${escapeHtml(game.imageUrl)}" alt="" width="494" style="display: block; width: 100%; height: auto; border-radius: 8px; margin-bottom: 14px;" /></a>`
            : "";
        const price = game.price
            ? `<span style="text-decoration: line-through; color: ${EMAIL_COLORS.muted};">${escapeHtml(game.price)}</span> `
            : "";
        const endsAt = game.endsAt
            ? `<p style="margin: 0 0 6px 0; font-size: 14px; color: ${EMAIL_COLORS.muted};">Son gün: ${escapeHtml(formatEndDate(game.endsAt))}</p>`
            : "";
        return emailCard(
            `${image}
            ${emailHeading(game.title)}
            <p style="margin: 0 0 6px 0; font-size: 14px;">${price}<strong>Ücretsiz</strong>, ${escapeHtml(storeName)}</p>
            ${endsAt}
            ${emailButton(game.url, "Oyunu al")}`,
        );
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
        html: renderEmail({
            title: games.length === 1 ? "Yeni ücretsiz oyun" : `${games.length} yeni ücretsiz oyun`,
            contentHtml: cards.join(""),
            footer: FOOTER,
        }),
        text,
        timeoutMs: EMAIL_TIMEOUT_MS,
    });
}

export function sendSilenceEmail(days: number): Promise<SendEmailResult> {
    const message = `${days} gündür Epic'ten yeni ücretsiz oyun gelmedi. Epic her hafta oyun verdiği için feed bozulmuş olabilir. Şimdilik mağazaya elle bak.`;
    const storeUrl = STORES.epic.fallbackUrl;
    return sendEmail({
        subject: "⚠️ Ücretsiz oyun takibi susmuş olabilir",
        html: renderEmail({
            title: "Ücretsiz oyun takibi susmuş olabilir",
            contentHtml: `${emailText(message)}
        <p style="margin: 0; font-size: 14px; line-height: 1.8;">${emailLink(storeUrl, "Epic'in ücretsiz oyunları")}<br />${emailLink(STORES.epic.feedUrl, "Feed")}</p>`,
            footer: FOOTER,
        }),
        text: `${message}\n\n${storeUrl}\n${STORES.epic.feedUrl}`,
        timeoutMs: EMAIL_TIMEOUT_MS,
    });
}
