import { NextResponse } from "next/server";
import { verifyCronSecret } from "@/lib/cron-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

// The privacy policy promises this limit; keep app/data/auth-content.ts in sync.
const RETENTION_DAYS = 90;
const LOG_TABLES = ["app_logs", "app_error_logs"] as const;

/** Permanently deletes telemetry and error logs older than the retention limit. */
export async function GET(request: Request) {
  // Cron secret only: accepting admin cookies would let any link trigger a deletion.
  if (!verifyCronSecret(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cutoff = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();

  try {
    const db = createAdminClient();
    const deleted: Record<string, number> = {};

    for (const table of LOG_TABLES) {
      const { count, error } = await db
        .from(table)
        .delete({ count: "exact" })
        .lt("created_at", cutoff);
      if (error) throw new Error(`Cleaning ${table} failed: ${error.message}`);
      deleted[table] = count ?? 0;
    }

    console.log("[cron/cleanup-logs]", { cutoff, deleted });
    return NextResponse.json({ cutoff, deleted });
  } catch (error) {
    console.error("[cron/cleanup-logs] Failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
