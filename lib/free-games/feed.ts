// Epic ve Steam'in ücretsiz oyunlarını LootScraper'ın Atom feed'lerinden okur.
// https://github.com/eikowagenknecht/lootscraper

export type FreeGameStore = "epic" | "steam";

export interface FreeGame {
    /** Feed'deki kalıcı <id>; aynı oyunun ikinci kez bildirilmemesini sağlar */
    id: string;
    store: FreeGameStore;
    title: string;
    url: string;
    imageUrl: string | null;
    /** ISO 8601; feed bitiş tarihi vermediyse null */
    endsAt: string | null;
    price: string | null;
}

interface StoreConfig {
    name: string;
    feedUrl: string;
    /** Feed'deki link bu alan adında değilse fallbackUrl kullanılır */
    domain: string;
    fallbackUrl: string;
}

export const STORES: Record<FreeGameStore, StoreConfig> = {
    epic: {
        name: "Epic Games",
        feedUrl: "https://feed.eikowagenknecht.com/lootscraper_epic_game.xml",
        domain: "epicgames.com",
        fallbackUrl: "https://store.epicgames.com/free-games",
    },
    steam: {
        name: "Steam",
        feedUrl: "https://feed.eikowagenknecht.com/lootscraper_steam_game.xml",
        domain: "steampowered.com",
        fallbackUrl: "https://store.steampowered.com/search/?maxprice=free&specials=1",
    },
};

const NAMED_ENTITIES: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
};

function decodeEntities(text: string): string {
    return text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (match, hex, dec, name) => {
        if (name) return NAMED_ENTITIES[name] ?? match;
        const code = hex ? parseInt(hex, 16) : parseInt(dec, 10);
        return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    });
}

function firstMatch(text: string, pattern: RegExp): string | null {
    const value = text.match(pattern)?.[1];
    return value ? decodeEntities(value).trim() || null : null;
}

function isHttpsUrl(raw: string | null, domain?: string): raw is string {
    if (!raw) return false;
    try {
        const { protocol, hostname } = new URL(raw);
        return (
            protocol === "https:" &&
            (!domain || hostname === domain || hostname.endsWith(`.${domain}`))
        );
    } catch {
        return false;
    }
}

export function parseFreeGamesFeed(xml: string, store: FreeGameStore): FreeGame[] {
    // Ücretsiz oyun yokken feed boş gelir; bu normaldir. Hata sayfası ya da
    // yarım kalmış yanıt ise "oyun yok" sanılmamalı.
    if (!/<feed[\s>]/.test(xml) || !xml.trimEnd().endsWith("</feed>")) {
        throw new Error("Yanıt geçerli bir Atom feed'i değil");
    }

    const { domain, fallbackUrl } = STORES[store];
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];

    return entries.map((entry) => {
        const id = firstMatch(entry, /<id>([^<]+)<\/id>/);
        const rawTitle = firstMatch(entry, /<title>([^<]+)<\/title>/);
        if (!id || !rawTitle) {
            throw new Error("Feed'in yapısı değişmiş: id ya da başlık okunamadı");
        }

        const link = firstMatch(entry, /<link href="([^"]+)"/);
        const image = firstMatch(entry, /<img src="([^"]+)"/);
        // Feed saatleri UTC verir: "2027-01-07 16:00"
        const validTo = entry.match(
            /Offer valid to:<\/b>\s*(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/,
        );

        return {
            id,
            store,
            // "Epic Games (Game, PC) - PAYDAY 3" -> "PAYDAY 3"
            title: rawTitle.replace(/^[^()]+\([^)]*\) - /, ""),
            url: isHttpsUrl(link, domain) ? link : fallbackUrl,
            imageUrl: isHttpsUrl(image) ? image : null,
            endsAt: validTo ? `${validTo[1]}T${validTo[2]}:00Z` : null,
            price: firstMatch(entry, /Recommended price[^<]*<\/b>\s*([^<]+)</),
        };
    });
}

export async function fetchFreeGames(store: FreeGameStore): Promise<FreeGame[]> {
    const res = await fetch(STORES[store].feedUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) {
        throw new Error(`Feed HTTP ${res.status} döndü`);
    }
    return parseFreeGamesFeed(await res.text(), store);
}
