import type { BseuAnnouncementItem } from "./types";

const ANNOUNCEMENT_BLOCK_REGEX =
    /<div[^>]*id="duyuru-bilgi_ic_(\d+)"[^>]*>[\s\S]*?<label class="ayinGunu">([^<]*)<\/label>[\s\S]*?<label class="ayAdi">([^<]*)<\/label>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;

const NAMED_ENTITIES: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
    ndash: "–",
    mdash: "—",
};

const DEFAULT_HEADERS: HeadersInit = {
    "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
        "AppleWebKit/537.36 (KHTML, like Gecko) " +
        "Chrome/120.0.0.0 Safari/537.36",
    "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.5",
};

export function decodeHtmlEntities(input: string): string {
    return input.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
        const lower = entity.toLowerCase();
        if (lower in NAMED_ENTITIES) {
            return NAMED_ENTITIES[lower];
        }
        if (lower.startsWith("#x")) {
            const code = parseInt(lower.slice(2), 16);
            if (!Number.isNaN(code) && code >= 0 && code <= 0x10ffff) {
                return String.fromCodePoint(code);
            }
        } else if (lower.startsWith("#")) {
            const code = parseInt(lower.slice(1), 10);
            if (!Number.isNaN(code) && code >= 0 && code <= 0x10ffff) {
                return String.fromCodePoint(code);
            }
        }
        return match;
    });
}

export function parseBseuAnnouncementsHtml(
    html: string,
    baseUrl: string,
): BseuAnnouncementItem[] {
    const items: BseuAnnouncementItem[] = [];
    const seenIds = new Set<string>();
    const regex = new RegExp(ANNOUNCEMENT_BLOCK_REGEX.source, ANNOUNCEMENT_BLOCK_REGEX.flags);

    let match: RegExpExecArray | null;
    while ((match = regex.exec(html)) !== null) {
        const annId = match[1].trim();
        if (!annId || seenIds.has(annId)) continue;
        seenIds.add(annId);

        const day = decodeHtmlEntities(match[2].trim());
        const month = decodeHtmlEntities(match[3].trim());
        const rawHref = decodeHtmlEntities(match[4].trim());
        const rawTitle = decodeHtmlEntities(match[5].trim());
        const cleanTitle = rawTitle.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

        let fullUrl = rawHref;
        try {
            fullUrl = new URL(rawHref, baseUrl).toString();
        } catch {
            fullUrl = rawHref;
        }

        const dateStr = `${day} ${month}`.replace(/\s+/g, " ").trim();

        items.push({
            id: annId,
            date: dateStr,
            title: cleanTitle,
            url: fullUrl,
        });
    }

    return items;
}

export async function fetchSourceAnnouncements(
    sourceUrl: string,
    timeoutMs = 6_000,
): Promise<BseuAnnouncementItem[]> {
    const res = await fetch(sourceUrl, {
        method: "GET",
        headers: DEFAULT_HEADERS,
        cache: "no-store",
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
        throw new Error(`HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ""}`);
    }

    const html = await res.text();
    return parseBseuAnnouncementsHtml(html, sourceUrl);
}
