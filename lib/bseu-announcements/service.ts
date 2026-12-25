import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchSourceAnnouncements } from "./scraper";
import { sendBseuAnnouncementEmail, sendBseuDiscordEmbed } from "./notify";
import type {
    BseuAnnouncementItem,
    BseuAnnouncementLogRow,
    BseuDashboardData,
    BseuEmailRecipient,
    BseuEnrichedAnnouncement,
    BseuEnvStatus,
    BseuRunResult,
    BseuRunStatus,
    BseuSettingsRow,
    BseuSourceCheckResult,
    BseuSourceRow,
} from "./types";

export const MAX_KNOWN_IDS = 500;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SETTINGS_ID = "default";

const DEFAULT_SETTINGS: BseuSettingsRow = {
    id: SETTINGS_ID,
    discord_enabled: true,
    discord_role_id: "1582670221867614300",
    email_enabled: true,
    email_recipients: [],
    last_checked_at: null,
    last_status: null,
    last_error: null,
    updated_at: new Date(0).toISOString(),
};

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function areStringArraysEqual(a: string[], b: string[]): boolean {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
    }
    return true;
}

function areAnnouncementListsEqual(
    a: BseuAnnouncementItem[],
    b: BseuAnnouncementItem[],
): boolean {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
        if (
            a[i].id !== b[i].id ||
            a[i].date !== b[i].date ||
            a[i].title !== b[i].title ||
            a[i].url !== b[i].url
        ) {
            return false;
        }
    }
    return true;
}

export function mergeKnownIds(
    currentIds: string[],
    prevIds: string[],
    excludedIds?: Set<string>,
): string[] {
    const excluded = excludedIds ?? new Set<string>();
    const merged: string[] = [];
    const seen = new Set<string>();

    for (const annId of currentIds) {
        if (!excluded.has(annId) && !seen.has(annId)) {
            merged.push(annId);
            seen.add(annId);
        }
    }
    for (const annId of prevIds) {
        if (!excluded.has(annId) && !seen.has(annId)) {
            merged.push(annId);
            seen.add(annId);
        }
    }
    return merged.slice(0, MAX_KNOWN_IDS);
}

export function normalizeEmailRecipients(raw: unknown): BseuEmailRecipient[] {
    if (!Array.isArray(raw)) return [];
    const seenEmails = new Set<string>();
    const result: BseuEmailRecipient[] = [];

    for (const entry of raw) {
        if (!entry || typeof entry !== "object") continue;
        const record = entry as Record<string, unknown>;
        const rawEmail = typeof record.email === "string" ? record.email.trim().toLowerCase() : "";
        if (!rawEmail || !EMAIL_REGEX.test(rawEmail) || seenEmails.has(rawEmail)) {
            continue;
        }
        seenEmails.add(rawEmail);

        const id =
            typeof record.id === "string" && record.id.trim().length > 0
                ? record.id.trim()
                : randomUUID();
        const name = typeof record.name === "string" ? record.name.trim().slice(0, 80) : "";
        const enabled = record.enabled !== undefined ? Boolean(record.enabled) : true;
        const sourceIds = Array.isArray(record.source_ids)
            ? Array.from(
                  new Set(
                      record.source_ids
                          .filter((s): s is string => typeof s === "string")
                          .map((s) => s.trim())
                          .filter(Boolean),
                  ),
              )
            : [];

        result.push({
            id,
            email: rawEmail,
            name,
            enabled,
            source_ids: sourceIds,
        });
    }

    return result;
}

export function isMissingTableError(err: unknown): boolean {
    if (!err || typeof err !== "object") return false;
    const e = err as { code?: string; message?: string };
    if (e.code === "42P01" || e.code === "PGRST205") return true;
    const msg = (e.message || "").toLowerCase();
    return (
        msg.includes("does not exist") ||
        msg.includes("could not find the table") ||
        msg.includes("schema cache")
    );
}

export function getBseuEnvStatus(): BseuEnvStatus {
    return {
        discordWebhookConfigured: Boolean((process.env.BSEU_DISCORD_WEBHOOK_URL || "").trim()),
        resendConfigured: Boolean((process.env.RESEND_API_KEY || "").trim()),
        cronSecretConfigured: Boolean((process.env.CRON_SECRET || "").trim()),
    };
}

function normalizeSettingsRow(row: Record<string, unknown>): BseuSettingsRow {
    const rawStatus = row.last_status;
    const lastStatus: BseuRunStatus | null =
        rawStatus === "ok" || rawStatus === "partial" || rawStatus === "error" ? rawStatus : null;

    return {
        id: typeof row.id === "string" ? row.id : SETTINGS_ID,
        discord_enabled: row.discord_enabled !== undefined ? Boolean(row.discord_enabled) : true,
        discord_role_id: typeof row.discord_role_id === "string" ? row.discord_role_id : "",
        email_enabled: row.email_enabled !== undefined ? Boolean(row.email_enabled) : true,
        email_recipients: normalizeEmailRecipients(row.email_recipients),
        last_checked_at: typeof row.last_checked_at === "string" ? row.last_checked_at : null,
        last_status: lastStatus,
        last_error: typeof row.last_error === "string" ? row.last_error : null,
        updated_at: typeof row.updated_at === "string" ? row.updated_at : new Date().toISOString(),
    };
}

function normalizeSourceRow(row: Record<string, unknown>): BseuSourceRow {
    const rawItems = Array.isArray(row.latest_items) ? row.latest_items : [];
    const latestItems: BseuAnnouncementItem[] = rawItems
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item) => ({
            id: String(item.id || ""),
            date: String(item.date || ""),
            title: String(item.title || ""),
            url: String(item.url || ""),
        }))
        .filter((item) => Boolean(item.id && item.title));

    const knownIds = Array.isArray(row.known_ids)
        ? row.known_ids.filter((id): id is string => typeof id === "string" && id.length > 0)
        : [];

    const rawStatus = row.last_status;
    const lastStatus: "ok" | "error" | null =
        rawStatus === "ok" || rawStatus === "error" ? rawStatus : null;

    return {
        id: String(row.id || ""),
        name: String(row.name || ""),
        url: String(row.url || ""),
        color: typeof row.color === "string" && row.color.trim() ? row.color.trim() : "#2563EB",
        enabled: row.enabled !== undefined ? Boolean(row.enabled) : true,
        discord_enabled: row.discord_enabled !== undefined ? Boolean(row.discord_enabled) : true,
        email_enabled: row.email_enabled !== undefined ? Boolean(row.email_enabled) : true,
        known_ids: knownIds,
        latest_items: latestItems,
        last_checked_at: typeof row.last_checked_at === "string" ? row.last_checked_at : null,
        last_status: lastStatus,
        last_error: typeof row.last_error === "string" ? row.last_error : null,
        sort_order: typeof row.sort_order === "number" ? row.sort_order : 0,
        created_at: typeof row.created_at === "string" ? row.created_at : new Date().toISOString(),
        updated_at: typeof row.updated_at === "string" ? row.updated_at : new Date().toISOString(),
    };
}

function normalizeLogRow(row: Record<string, unknown>): BseuAnnouncementLogRow {
    return {
        id: String(row.id || ""),
        source_id: String(row.source_id || ""),
        announcement_id: String(row.announcement_id || ""),
        title: String(row.title || ""),
        date_label: String(row.date_label || ""),
        url: String(row.url || ""),
        notified_discord: Boolean(row.notified_discord),
        notified_emails: Array.isArray(row.notified_emails)
            ? row.notified_emails.filter((e): e is string => typeof e === "string")
            : [],
        detected_at: typeof row.detected_at === "string" ? row.detected_at : new Date().toISOString(),
    };
}

export async function ensureSettingsRow(): Promise<BseuSettingsRow> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
        .from("bseu_announcement_settings")
        .select("*")
        .eq("id", SETTINGS_ID)
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (data) {
        return normalizeSettingsRow(data as Record<string, unknown>);
    }

    const { data: inserted, error: insertError } = await supabase
        .from("bseu_announcement_settings")
        .insert({ id: SETTINGS_ID })
        .select("*")
        .single();

    if (insertError) {
        throw insertError;
    }

    return normalizeSettingsRow(inserted as Record<string, unknown>);
}

export async function getAllSources(): Promise<BseuSourceRow[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
        .from("bseu_announcement_sources")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (error) {
        throw error;
    }

    return (data || []).map((row) => normalizeSourceRow(row as Record<string, unknown>));
}

export async function getBseuDashboardData(): Promise<BseuDashboardData> {
    const envStatus = getBseuEnvStatus();

    try {
        const supabase = createAdminClient();
        const [settings, sources, logsRes] = await Promise.all([
            ensureSettingsRow(),
            getAllSources(),
            supabase
                .from("bseu_announcements_log")
                .select("*")
                .order("detected_at", { ascending: false })
                .limit(100),
        ]);

        if (logsRes.error) {
            throw logsRes.error;
        }

        const logs = (logsRes.data || []).map((row) =>
            normalizeLogRow(row as Record<string, unknown>),
        );

        return {
            settings,
            sources,
            logs,
            envStatus,
            schemaReady: true,
        };
    } catch (err) {
        if (isMissingTableError(err)) {
            return {
                settings: DEFAULT_SETTINGS,
                sources: [],
                logs: [],
                envStatus,
                schemaReady: false,
                schemaError:
                    "Supabase tabloları henüz oluşturulmamış. Lütfen docs/sql/bseu_announcements.sql dosyasını Supabase SQL Editor içinde çalıştırın.",
            };
        }
        throw err;
    }
}

export async function runBseuAnnouncementCheck(options?: {
    notify?: boolean;
    dryRun?: boolean;
}): Promise<BseuRunResult> {
    const notify = options?.notify !== false;
    const dryRun = Boolean(options?.dryRun);
    const checkedAt = new Date().toISOString();

    const supabase = createAdminClient();
    const [settings, allSources] = await Promise.all([
        ensureSettingsRow(),
        getAllSources(),
    ]);
    const enabledSources = allSources.filter((s) => s.enabled);

    const errors: string[] = [];
    const sourceResults: BseuSourceCheckResult[] = [];
    const allNewAnnouncements: BseuEnrichedAnnouncement[] = [];
    const emailEligibleAnnouncements: BseuEnrichedAnnouncement[] = [];

    const discordSentMap = new Map<string, boolean>();
    const emailSentMap = new Map<string, Set<string>>();
    const logKey = (srcId: string, annId: string) => `${srcId}::${annId}`;

    let totalDiscordSent = 0;
    let totalEmailSent = 0;

    // Fetch all enabled sources in parallel
    const settled = await Promise.allSettled(
        enabledSources.map(async (source) => {
            const items = await fetchSourceAnnouncements(source.url, 6_000);
            return { source, items };
        }),
    );

    const sourceUpdates: Array<{
        id: string;
        payload: Record<string, unknown>;
    }> = [];

    for (let i = 0; i < settled.length; i++) {
        const source = enabledSources[i];
        const outcome = settled[i];

        if (outcome.status === "rejected") {
            const errMsg =
                outcome.reason instanceof Error
                    ? outcome.reason.message
                    : "Kaynak sayfası okunamadı";
            errors.push(`[${source.name}] ${errMsg}`);
            sourceResults.push({
                source_id: source.id,
                source_name: source.name,
                status: "error",
                fetched_count: 0,
                new_count: 0,
                discord_sent: 0,
                discord_failed: 0,
                error: errMsg,
            });
            sourceUpdates.push({
                id: source.id,
                payload: {
                    last_checked_at: checkedAt,
                    last_status: "error",
                    last_error: errMsg,
                    updated_at: checkedAt,
                },
            });
            continue;
        }

        const { items } = outcome.value;
        const currentIds = items.map((item) => item.id);
        const prevIdsSet = new Set(source.known_ids);
        const isSourceInitial = source.known_ids.length === 0 && !source.last_checked_at;

        if (isSourceInitial) {
            sourceResults.push({
                source_id: source.id,
                source_name: source.name,
                status: "initial",
                fetched_count: items.length,
                new_count: 0,
                discord_sent: 0,
                discord_failed: 0,
            });
            sourceUpdates.push({
                id: source.id,
                payload: {
                    known_ids: mergeKnownIds(currentIds, source.known_ids),
                    latest_items: items.slice(0, 5),
                    last_checked_at: checkedAt,
                    last_status: "ok",
                    last_error: null,
                    updated_at: checkedAt,
                },
            });
            continue;
        }

        const newItems: BseuEnrichedAnnouncement[] = items
            .filter((item) => !prevIdsSet.has(item.id))
            .map((item) => ({
                ...item,
                source_id: source.id,
                source_name: source.name,
                source_url: source.url,
                color: source.color,
            }));

        const failedDiscordIds = new Set<string>();
        let discordSent = 0;
        let discordFailed = 0;

        const shouldSendDiscord =
            notify && !dryRun && settings.discord_enabled && source.discord_enabled;

        for (let j = 0; j < newItems.length; j++) {
            const ann = newItems[j];
            const key = logKey(ann.source_id, ann.id);
            allNewAnnouncements.push(ann);

            if (shouldSendDiscord) {
                const res = await sendBseuDiscordEmbed(ann, settings.discord_role_id);
                if (res.success) {
                    discordSent++;
                    totalDiscordSent++;
                    discordSentMap.set(key, true);
                } else {
                    discordFailed++;
                    failedDiscordIds.add(ann.id);
                    discordSentMap.set(key, false);
                    errors.push(
                        `[Discord - ${source.name}] #${ann.id}: ${res.error || "Gönderilemedi"}`,
                    );
                }
                if (j < newItems.length - 1) {
                    await sleep(350);
                }
            } else {
                discordSentMap.set(key, false);
            }

            if (notify && !dryRun && settings.email_enabled && source.email_enabled) {
                emailEligibleAnnouncements.push(ann);
            }
        }

        const nextKnownIds = mergeKnownIds(currentIds, source.known_ids, failedDiscordIds);
        const nextLatestItems =
            failedDiscordIds.size > 0
                ? source.latest_items
                : items.length > 0
                  ? items.slice(0, 5)
                  : source.latest_items;

        const nextStatus: "ok" | "error" = discordFailed > 0 ? "error" : "ok";
        const nextError =
            discordFailed > 0
                ? `${discordFailed} Discord bildirimi başarısız oldu.`
                : null;

        sourceResults.push({
            source_id: source.id,
            source_name: source.name,
            status: nextStatus,
            fetched_count: items.length,
            new_count: newItems.length,
            discord_sent: discordSent,
            discord_failed: discordFailed,
            error:
                discordFailed > 0
                    ? `${discordFailed} Discord bildirimi gönderilemedi (bir sonraki kontrolde yeniden denenecek).`
                    : undefined,
        });

        const knownIdsChanged = !areStringArraysEqual(nextKnownIds, source.known_ids);
        const latestItemsChanged = !areAnnouncementListsEqual(
            nextLatestItems,
            source.latest_items,
        );
        const statusChanged =
            source.last_status !== nextStatus || (source.last_error ?? null) !== nextError;
        const needsSourceUpdate =
            knownIdsChanged ||
            latestItemsChanged ||
            statusChanged ||
            nextStatus === "error" ||
            !source.last_checked_at;

        if (needsSourceUpdate) {
            const payload: Record<string, unknown> = {
                last_checked_at: checkedAt,
                last_status: nextStatus,
                last_error: nextError,
                updated_at: checkedAt,
            };
            if (knownIdsChanged) {
                payload.known_ids = nextKnownIds;
            }
            if (latestItemsChanged) {
                payload.latest_items = nextLatestItems;
            }
            sourceUpdates.push({
                id: source.id,
                payload,
            });
        }
    }

    // Batched email dispatch per enabled recipient
    if (
        notify &&
        !dryRun &&
        settings.email_enabled &&
        emailEligibleAnnouncements.length > 0
    ) {
        const activeRecipients = settings.email_recipients.filter((r) => r.enabled);
        for (let idx = 0; idx < activeRecipients.length; idx++) {
            const recipient = activeRecipients[idx];
            const matching = emailEligibleAnnouncements.filter(
                (ann) =>
                    recipient.source_ids.length === 0 ||
                    recipient.source_ids.includes(ann.source_id),
            );
            if (matching.length === 0) continue;

            const emailRes = await sendBseuAnnouncementEmail({
                to: recipient.email,
                recipientName: recipient.name,
                announcements: matching,
            });

            if (emailRes.success) {
                totalEmailSent++;
                for (const ann of matching) {
                    const key = logKey(ann.source_id, ann.id);
                    if (!emailSentMap.has(key)) {
                        emailSentMap.set(key, new Set<string>());
                    }
                    emailSentMap.get(key)!.add(recipient.email);
                }
            } else {
                errors.push(
                    `[E-Posta - ${recipient.email}] ${emailRes.error || "Gönderilemedi"}`,
                );
            }

            if (idx < activeRecipients.length - 1) {
                await sleep(550);
            }
        }
    }

    const overallStatus: BseuRunStatus =
        errors.length === 0
            ? "ok"
            : sourceResults.some((s) => s.status === "ok" || s.status === "initial")
              ? "partial"
              : "error";

    if (!dryRun) {
        // Persist source updates (only sources with actual data/status changes)
        if (sourceUpdates.length > 0) {
            await Promise.allSettled(
                sourceUpdates.map(async (u) => {
                    const { error } = await supabase
                        .from("bseu_announcement_sources")
                        .update(u.payload)
                        .eq("id", u.id);
                    if (error) {
                        errors.push(`[DB - source:${u.id}] ${error.message}`);
                    }
                }),
            );
        }

        // Persist detected announcement logs
        if (allNewAnnouncements.length > 0) {
            const logRows = allNewAnnouncements.map((ann) => {
                const key = logKey(ann.source_id, ann.id);
                return {
                    source_id: ann.source_id,
                    announcement_id: ann.id,
                    title: ann.title,
                    date_label: ann.date,
                    url: ann.url,
                    notified_discord: Boolean(discordSentMap.get(key)),
                    notified_emails: Array.from(emailSentMap.get(key) ?? []),
                    detected_at: checkedAt,
                };
            });

            const { error: logError } = await supabase
                .from("bseu_announcements_log")
                .upsert(logRows, { onConflict: "source_id,announcement_id" });

            if (logError) {
                errors.push(`[DB - log] ${logError.message}`);
            }
        }

        // Persist run summary on settings row
        const finalStatus: BseuRunStatus =
            errors.length === 0
                ? "ok"
                : overallStatus === "error"
                  ? "error"
                  : "partial";

        const { error: settingsUpdateError } = await supabase
            .from("bseu_announcement_settings")
            .update({
                last_checked_at: checkedAt,
                last_status: finalStatus,
                last_error: errors.length > 0 ? errors.join(" | ").slice(0, 1000) : null,
                updated_at: checkedAt,
            })
            .eq("id", SETTINGS_ID);

        if (settingsUpdateError) {
            errors.push(`[DB - settings] ${settingsUpdateError.message}`);
        }
    }

    return {
        success: errors.length === 0,
        status: errors.length === 0 ? "ok" : overallStatus,
        dry_run: dryRun,
        checked_at: checkedAt,
        checked_sources: enabledSources.length,
        new_announcements_count: allNewAnnouncements.length,
        discord_sent_count: totalDiscordSent,
        email_sent_count: totalEmailSent,
        new_announcements: allNewAnnouncements,
        sources: sourceResults,
        errors,
    };
}
