import { NextResponse } from "next/server";
import { validateSession, extractAuthToken } from "@/lib/server-utils";
import { createAdminClient } from "@/lib/supabase/admin";
import {
    getAllSources,
    getBseuDashboardData,
    isMissingTableError,
    normalizeEmailRecipients,
    runBseuAnnouncementCheck,
} from "@/lib/bseu-announcements/service";
import {
    sendBseuAnnouncementEmail,
    sendBseuDiscordEmbed,
    sendBseuDiscordTestEmbed,
    sendBseuTestEmail,
} from "@/lib/bseu-announcements/notify";
import type { BseuEnrichedAnnouncement } from "@/lib/bseu-announcements/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const SLUG_REGEX = /^[a-z0-9_-]{2,48}$/;
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidHttpUrl(raw: string): boolean {
    try {
        const parsed = new URL(raw);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

function handleError(context: string, err: unknown) {
    if (isMissingTableError(err)) {
        return NextResponse.json(
            {
                error:
                    "Supabase tabloları henüz oluşturulmamış. docs/sql/bseu_announcements.sql dosyasını çalıştırın.",
            },
            { status: 503 },
        );
    }
    console.error(`[admin/bseu-announcements] ${context}:`, err);
    return NextResponse.json(
        { error: err instanceof Error ? err.message : "Internal Server Error" },
        { status: 500 },
    );
}

// -----------------------------------------------------------------------------
// GET: Fetch settings, sources, recent logs, env status
// -----------------------------------------------------------------------------
export async function GET(request: Request) {
    const token = extractAuthToken(request);
    if (!(await validateSession(token))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const data = await getBseuDashboardData();
        return NextResponse.json({ success: true, ...data });
    } catch (err) {
        return handleError("GET error", err);
    }
}

// -----------------------------------------------------------------------------
// POST: Run check, test Discord/email, add source, resend log notification
// -----------------------------------------------------------------------------
export async function POST(request: Request) {
    const token = extractAuthToken(request);
    if (!(await validateSession(token))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const action = typeof body.action === "string" ? body.action : "";

        if (action === "run") {
            const result = await runBseuAnnouncementCheck({
                notify: body.notify !== false,
                dryRun: Boolean(body.dryRun),
            });
            return NextResponse.json({ ...result }, { status: result.errors.length === 0 ? 200 : 207 });
        }

        if (action === "test_discord") {
            const sources = await getAllSources();
            const res = await sendBseuDiscordTestEmbed(sources);
            if (!res.success) {
                return NextResponse.json(
                    { success: false, error: res.error || "Discord test mesajı gönderilemedi." },
                    { status: 502 },
                );
            }
            return NextResponse.json({ success: true });
        }

        if (action === "test_email") {
            const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
            const name = typeof body.name === "string" ? body.name.trim() : "";
            if (!email || !EMAIL_REGEX.test(email)) {
                return NextResponse.json(
                    { success: false, error: "Geçerli bir e-posta adresi girin." },
                    { status: 400 },
                );
            }
            const res = await sendBseuTestEmail(email, name);
            if (!res.success) {
                return NextResponse.json(
                    { success: false, error: res.error || "Test e-postası gönderilemedi." },
                    { status: 502 },
                );
            }
            return NextResponse.json({ success: true });
        }

        if (action === "add_source") {
            const id = typeof body.id === "string" ? body.id.trim().toLowerCase() : "";
            const name = typeof body.name === "string" ? body.name.trim() : "";
            const url = typeof body.url === "string" ? body.url.trim() : "";
            const color = typeof body.color === "string" ? body.color.trim() : "#2563EB";
            const enabled = body.enabled !== undefined ? Boolean(body.enabled) : true;
            const discordEnabled =
                body.discord_enabled !== undefined ? Boolean(body.discord_enabled) : true;
            const emailEnabled =
                body.email_enabled !== undefined ? Boolean(body.email_enabled) : true;
            const sortOrder =
                typeof body.sort_order === "number" && Number.isFinite(body.sort_order)
                    ? Math.trunc(body.sort_order)
                    : 100;

            if (!SLUG_REGEX.test(id)) {
                return NextResponse.json(
                    {
                        error:
                            "Kaynak ID yalnızca küçük harf, rakam, '_' ve '-' içerebilir (2-48 karakter).",
                    },
                    { status: 400 },
                );
            }
            if (!name) {
                return NextResponse.json({ error: "Kaynak adı zorunludur." }, { status: 400 });
            }
            if (!isValidHttpUrl(url)) {
                return NextResponse.json(
                    { error: "Geçerli bir http/https URL girin." },
                    { status: 400 },
                );
            }
            if (!HEX_COLOR_REGEX.test(color)) {
                return NextResponse.json(
                    { error: "Renk #RRGGBB formatında olmalıdır." },
                    { status: 400 },
                );
            }

            const supabase = createAdminClient();
            const now = new Date().toISOString();
            const { data: source, error } = await supabase
                .from("bseu_announcement_sources")
                .insert({
                    id,
                    name,
                    url,
                    color,
                    enabled,
                    discord_enabled: discordEnabled,
                    email_enabled: emailEnabled,
                    sort_order: sortOrder,
                    updated_at: now,
                })
                .select("*")
                .single();

            if (error) {
                if (error.code === "23505") {
                    return NextResponse.json(
                        { error: `"${id}" kimliğiyle bir kaynak zaten mevcut.` },
                        { status: 409 },
                    );
                }
                throw error;
            }

            return NextResponse.json({ success: true, source }, { status: 201 });
        }

        if (action === "resend_log") {
            const logId = typeof body.id === "string" ? body.id.trim() : "";
            const sendDiscord = Boolean(body.discord);
            const rawEmails = Array.isArray(body.emails) ? body.emails : [];
            const targetEmails = Array.from(
                new Set(
                    rawEmails
                        .filter((e): e is string => typeof e === "string")
                        .map((e) => e.trim().toLowerCase())
                        .filter((e) => EMAIL_REGEX.test(e)),
                ),
            );

            if (!logId) {
                return NextResponse.json({ error: "Log ID zorunludur." }, { status: 400 });
            }
            if (!sendDiscord && targetEmails.length === 0) {
                return NextResponse.json(
                    { error: "Discord veya en az bir geçerli e-posta seçilmelidir." },
                    { status: 400 },
                );
            }

            const supabase = createAdminClient();
            const { data: logRow, error: logError } = await supabase
                .from("bseu_announcements_log")
                .select("*")
                .eq("id", logId)
                .maybeSingle();

            if (logError) throw logError;
            if (!logRow) {
                return NextResponse.json({ error: "Duyuru kaydı bulunamadı." }, { status: 404 });
            }

            const [{ data: sourceRow }, { data: settingsRow }] = await Promise.all([
                supabase
                    .from("bseu_announcement_sources")
                    .select("*")
                    .eq("id", logRow.source_id)
                    .maybeSingle(),
                supabase
                    .from("bseu_announcement_settings")
                    .select("discord_role_id")
                    .eq("id", "default")
                    .maybeSingle(),
            ]);

            const enriched: BseuEnrichedAnnouncement = {
                id: String(logRow.announcement_id),
                date: String(logRow.date_label || ""),
                title: String(logRow.title),
                url: String(logRow.url),
                source_id: String(logRow.source_id),
                source_name: String(sourceRow?.name || logRow.source_id),
                source_url: String(sourceRow?.url || logRow.url),
                color: String(sourceRow?.color || "#2563EB"),
            };

            const errors: string[] = [];
            let discordOk = Boolean(logRow.notified_discord);
            const sentEmailsSet = new Set<string>(
                Array.isArray(logRow.notified_emails)
                    ? logRow.notified_emails.filter((e: unknown): e is string => typeof e === "string")
                    : [],
            );

            if (sendDiscord) {
                const dRes = await sendBseuDiscordEmbed(
                    enriched,
                    typeof settingsRow?.discord_role_id === "string"
                        ? settingsRow.discord_role_id
                        : null,
                );
                if (dRes.success) {
                    discordOk = true;
                } else {
                    errors.push(`Discord: ${dRes.error || "Gönderilemedi"}`);
                }
            }

            for (const email of targetEmails) {
                const eRes = await sendBseuAnnouncementEmail({
                    to: email,
                    announcements: [enriched],
                });
                if (eRes.success) {
                    sentEmailsSet.add(email);
                } else {
                    errors.push(`${email}: ${eRes.error || "Gönderilemedi"}`);
                }
            }

            const updatedEmails = Array.from(sentEmailsSet);
            await supabase
                .from("bseu_announcements_log")
                .update({
                    notified_discord: discordOk,
                    notified_emails: updatedEmails,
                })
                .eq("id", logId);

            return NextResponse.json(
                {
                    success: errors.length === 0,
                    notified_discord: discordOk,
                    notified_emails: updatedEmails,
                    errors,
                },
                { status: errors.length === 0 ? 200 : 207 },
            );
        }

        return NextResponse.json({ error: "Geçersiz action değeri." }, { status: 400 });
    } catch (err) {
        return handleError("POST error", err);
    }
}

// -----------------------------------------------------------------------------
// PUT: Update global settings (incl. dynamic email recipients) or a source
// -----------------------------------------------------------------------------
export async function PUT(request: Request) {
    const token = extractAuthToken(request);
    if (!(await validateSession(token))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const target = typeof body.target === "string" ? body.target : "";
        const supabase = createAdminClient();
        const now = new Date().toISOString();

        if (target === "settings") {
            const updateData: Record<string, unknown> = { updated_at: now };
            if (body.discord_enabled !== undefined) {
                updateData.discord_enabled = Boolean(body.discord_enabled);
            }
            if (body.discord_role_id !== undefined) {
                const rawRole = String(body.discord_role_id || "").trim();
                if (rawRole && !/^\d+$/.test(rawRole)) {
                    return NextResponse.json(
                        { error: "Discord Rol ID yalnızca rakamlardan oluşmalıdır." },
                        { status: 400 },
                    );
                }
                updateData.discord_role_id = rawRole;
            }
            if (body.email_enabled !== undefined) {
                updateData.email_enabled = Boolean(body.email_enabled);
            }
            if (body.email_recipients !== undefined) {
                updateData.email_recipients = normalizeEmailRecipients(body.email_recipients);
            }

            const { data: settings, error } = await supabase
                .from("bseu_announcement_settings")
                .upsert({ id: "default", ...updateData }, { onConflict: "id" })
                .select("*")
                .single();

            if (error) throw error;
            return NextResponse.json({ success: true, settings });
        }

        if (target === "source") {
            const id = typeof body.id === "string" ? body.id.trim() : "";
            if (!id) {
                return NextResponse.json({ error: "Kaynak ID zorunludur." }, { status: 400 });
            }

            const updateData: Record<string, unknown> = { updated_at: now };
            if (body.name !== undefined) {
                const name = String(body.name).trim();
                if (!name) {
                    return NextResponse.json({ error: "Kaynak adı boş olamaz." }, { status: 400 });
                }
                updateData.name = name;
            }
            if (body.url !== undefined) {
                const url = String(body.url).trim();
                if (!isValidHttpUrl(url)) {
                    return NextResponse.json(
                        { error: "Geçerli bir http/https URL girin." },
                        { status: 400 },
                    );
                }
                updateData.url = url;
            }
            if (body.color !== undefined) {
                const color = String(body.color).trim();
                if (!HEX_COLOR_REGEX.test(color)) {
                    return NextResponse.json(
                        { error: "Renk #RRGGBB formatında olmalıdır." },
                        { status: 400 },
                    );
                }
                updateData.color = color;
            }
            if (body.enabled !== undefined) updateData.enabled = Boolean(body.enabled);
            if (body.discord_enabled !== undefined) {
                updateData.discord_enabled = Boolean(body.discord_enabled);
            }
            if (body.email_enabled !== undefined) {
                updateData.email_enabled = Boolean(body.email_enabled);
            }
            if (typeof body.sort_order === "number" && Number.isFinite(body.sort_order)) {
                updateData.sort_order = Math.trunc(body.sort_order);
            }

            const { data: source, error } = await supabase
                .from("bseu_announcement_sources")
                .update(updateData)
                .eq("id", id)
                .select("*")
                .single();

            if (error) throw error;
            return NextResponse.json({ success: true, source });
        }

        return NextResponse.json({ error: "Geçersiz target değeri." }, { status: 400 });
    } catch (err) {
        return handleError("PUT error", err);
    }
}

// -----------------------------------------------------------------------------
// DELETE: Delete a source or delete/clear announcement logs
// -----------------------------------------------------------------------------
export async function DELETE(request: Request) {
    const token = extractAuthToken(request);
    if (!(await validateSession(token))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const target = typeof body.target === "string" ? body.target : "";
        const supabase = createAdminClient();

        if (target === "source") {
            const id = typeof body.id === "string" ? body.id.trim() : "";
            if (!id) {
                return NextResponse.json({ error: "Kaynak ID zorunludur." }, { status: 400 });
            }
            const { error } = await supabase
                .from("bseu_announcement_sources")
                .delete()
                .eq("id", id);
            if (error) throw error;
            return NextResponse.json({ success: true });
        }

        if (target === "log") {
            if (body.clear_all === true) {
                const { error } = await supabase
                    .from("bseu_announcements_log")
                    .delete()
                    .not("id", "is", null);
                if (error) throw error;
                return NextResponse.json({ success: true });
            }

            const id = typeof body.id === "string" ? body.id.trim() : "";
            if (!id) {
                return NextResponse.json({ error: "Log ID zorunludur." }, { status: 400 });
            }
            const { error } = await supabase
                .from("bseu_announcements_log")
                .delete()
                .eq("id", id);
            if (error) throw error;
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: "Geçersiz target değeri." }, { status: 400 });
    } catch (err) {
        return handleError("DELETE error", err);
    }
}
