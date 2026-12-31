import type { SendEmailResult } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchFreeGames, STORES, type FreeGame, type FreeGameStore } from "./feed";
import { sendFreeGamesEmail, sendSilenceEmail } from "./notify";

const TABLE = "free_games_notified";
const DAY_MS = 24 * 60 * 60 * 1000;
/** Epic haftada bir oyun verir; bu kadar sessizlik feed'in bozulduğunu düşündürür */
const SILENCE_DAYS = 10;

interface NotifiedRow {
    id: string;
    source: FreeGameStore | "alert";
    title: string;
    url: string;
}

export interface FreeGamesRunResult {
    success: boolean;
    active: number;
    notified: string[];
    errors: string[];
}

type AdminClient = ReturnType<typeof createAdminClient>;

/**
 * Satırları göndermeden önce kaydeder ve yalnızca yeni eklenenlerin id'lerini
 * döndürür. Böylece çakışan iki çalışma aynı oyunu iki kez bildirmez.
 */
async function claim(supabase: AdminClient, rows: NotifiedRow[]): Promise<Set<string>> {
    if (rows.length === 0) return new Set();
    const { data, error } = await supabase
        .from(TABLE)
        .upsert(rows, { onConflict: "id", ignoreDuplicates: true })
        .select("id");
    if (error) throw error;
    return new Set(data.map((row) => row.id as string));
}

/** E-posta gitmediyse kaydı geri alır ki sonraki çalışma yeniden denesin */
async function sendOrRelease(
    supabase: AdminClient,
    ids: string[],
    send: () => Promise<SendEmailResult>,
): Promise<string[]> {
    const result = await send();
    if (result.success) return [];

    const errors = [`[E-posta] ${result.error ?? "Gönderilemedi"}`];
    const { error } = await supabase.from(TABLE).delete().in("id", ids);
    if (error) errors.push(`[DB] Kayıt geri alınamadı: ${error.message}`);
    return errors;
}

async function checkSilence(supabase: AdminClient): Promise<string[]> {
    const { data, error } = await supabase
        .from(TABLE)
        .select("id, notified_at")
        .eq("source", "epic")
        .order("notified_at", { ascending: false })
        .limit(1);
    if (error) throw error;

    const latest = data[0];
    if (!latest) return [];
    const days = Math.floor((Date.now() - Date.parse(latest.notified_at)) / DAY_MS);
    if (days < SILENCE_DAYS) return [];

    // Kimlik son oyuna bağlı olduğundan her sessizlik için tek uyarı gider
    const alertId = `alert:${latest.id}`;
    const claimed = await claim(supabase, [
        {
            id: alertId,
            source: "alert",
            title: `${days} gündür yeni Epic oyunu yok`,
            url: STORES.epic.feedUrl,
        },
    ]);
    if (claimed.size === 0) return [];
    return sendOrRelease(supabase, [alertId], () => sendSilenceEmail(days));
}

export async function runFreeGamesCheck(): Promise<FreeGamesRunResult> {
    const supabase = createAdminClient();
    const stores = Object.keys(STORES) as FreeGameStore[];
    const settled = await Promise.allSettled(stores.map(fetchFreeGames));

    const errors: string[] = [];
    const games: FreeGame[] = [];
    settled.forEach((outcome, i) => {
        if (outcome.status === "fulfilled") {
            games.push(...outcome.value);
        } else {
            const { reason } = outcome;
            errors.push(
                `[${STORES[stores[i]].name}] ${reason instanceof Error ? reason.message : "Feed okunamadı"}`,
            );
        }
    });

    const claimed = await claim(
        supabase,
        games.map(({ id, store, title, url }) => ({ id, source: store, title, url })),
    );
    const newGames = games.filter((game) => claimed.has(game.id));

    let notified: string[] = [];
    if (newGames.length > 0) {
        const sendErrors = await sendOrRelease(
            supabase,
            newGames.map((game) => game.id),
            () => sendFreeGamesEmail(newGames),
        );
        errors.push(...sendErrors);
        if (sendErrors.length === 0) notified = newGames.map((game) => game.title);
    }

    errors.push(...(await checkSilence(supabase)));

    return { success: errors.length === 0, active: games.length, notified, errors };
}
