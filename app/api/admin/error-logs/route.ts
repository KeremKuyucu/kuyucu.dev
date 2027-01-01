import { NextResponse } from "next/server";
import { validateSession, extractAuthToken } from "@/lib/server-utils";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUserDisplayMap } from "@/lib/admin-users";

function sanitizeSearchQuery(raw: string): string {
    return raw
        .trim()
        .slice(0, 120)
        .replace(/[,()"*]/g, "")
        .replace(/\\/g, "\\\\")
        .replace(/%/g, "\\%")
        .replace(/_/g, "\\_")
        .trim();
}

export async function GET(request: Request) {
    const token = extractAuthToken(request);
    if (!(await validateSession(token))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const url = new URL(request.url);
        const limitParam = url.searchParams.get("limit") || "300";
        const appParam = url.searchParams.get("app");
        const searchParam = url.searchParams.get("search");

        const isAll = limitParam.toLowerCase() === "all";
        const parsedLimit = parseInt(limitParam, 10) || 300;
        const targetLimit = isAll ? 5000 : Math.min(Math.max(parsedLimit, 10), 5000);

        const supabase = createAdminClient();

        let query = supabase
            .from("app_error_logs")
            .select("*", { count: "exact" })
            .order("created_at", { ascending: false })
            .limit(targetLimit);

        if (appParam && appParam !== "all") {
            query = query.eq("app_name", appParam);
        }

        if (searchParam && searchParam.trim()) {
            const s = sanitizeSearchQuery(searchParam);
            if (s) {
                query = query.or(
                    `message.ilike.%${s}%,event.ilike.%${s}%,uid.ilike.%${s}%,ip_address.ilike.%${s}%,app_name.ilike.%${s}%`
                );
            }
        }

        const { data: logs, count, error: logsError } = await query;

        if (logsError) throw logsError;

        const errorLogs = logs || [];

        // Fetch distinct app names across error logs so app filter options do not collapse
        let apps: string[] = [];
        try {
            const { data: appRows } = await supabase
                .from("app_error_logs")
                .select("app_name")
                .order("created_at", { ascending: false })
                .limit(5000);

            const appSet = new Set<string>();
            if (Array.isArray(appRows)) {
                for (const row of appRows) {
                    if (typeof row.app_name === "string" && row.app_name.trim()) {
                        appSet.add(row.app_name.trim());
                    }
                }
            }
            for (const log of errorLogs) {
                if (typeof log.app_name === "string" && log.app_name.trim()) {
                    appSet.add(log.app_name.trim());
                }
            }
            apps = Array.from(appSet).sort((a, b) => a.localeCompare(b));
        } catch (e) {
            console.error("Error fetching distinct app names for error-logs:", e);
            apps = Array.from(
                new Set(
                    errorLogs
                        .map((l) => (typeof l.app_name === "string" ? l.app_name.trim() : ""))
                        .filter(Boolean)
                )
            ).sort((a, b) => a.localeCompare(b));
        }

        const users = await getUserDisplayMap(supabase);

        return NextResponse.json({
            logs: errorLogs,
            total_count: count ?? errorLogs.length,
            users,
            apps,
        });
    } catch (error) {
        console.error("Admin Error Logs GET error:", error);
        return NextResponse.json({ error: "Failed to load error logs" }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const token = extractAuthToken(request);
    if (!(await validateSession(token))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { id, ids, clear_all, app } = body;

        const supabase = createAdminClient();

        if (clear_all) {
            let query = supabase.from("app_error_logs").delete();
            if (app && app !== "all") {
                query = query.eq("app_name", app);
            } else {
                query = query.neq("id", "00000000-0000-0000-0000-000000000000"); // deletes all
            }

            const { error } = await query;
            if (error) throw error;
            return NextResponse.json({ success: true, message: "Cleared all error logs" });
        }

        if (id) {
            const { error } = await supabase
                .from("app_error_logs")
                .delete()
                .eq("id", id);

            if (error) throw error;
            return NextResponse.json({ success: true, deleted: [id] });
        }

        if (Array.isArray(ids) && ids.length > 0) {
            const { error } = await supabase
                .from("app_error_logs")
                .delete()
                .in("id", ids);

            if (error) throw error;
            return NextResponse.json({ success: true, deleted: ids });
        }

        return NextResponse.json({ error: "Missing log ID(s)" }, { status: 400 });
    } catch (error) {
        console.error("Admin Error Logs DELETE error:", error);
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}
