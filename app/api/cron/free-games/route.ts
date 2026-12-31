import { NextRequest, NextResponse } from "next/server";
import { isMissingTableError } from "@/lib/bseu-announcements/service";
import { verifyCronSecret } from "@/lib/cron-auth";
import { runFreeGamesCheck } from "@/lib/free-games/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const RESPONSE_HEADERS: HeadersInit = {
    "Cache-Control": "no-store, max-age=0",
};

function respond(body: object, status: number) {
    return NextResponse.json(body, { status, headers: RESPONSE_HEADERS });
}

// Saatlik olarak cron-job.org çağırır. Kısmi hatalar da 2xx dışı döner ki
// cron-job.org hata bildirimi gönderebilsin.
export async function GET(req: NextRequest) {
    if (!verifyCronSecret(req.headers.get("authorization"), process.env.CRON_SECRET)) {
        return respond({ error: "Unauthorized" }, 401);
    }

    try {
        const result = await runFreeGamesCheck();
        if (!result.success) console.error("[cron/free-games]", result.errors);
        return respond(result, result.success ? 200 : 502);
    } catch (err) {
        if (isMissingTableError(err)) {
            return respond(
                {
                    error:
                        "Supabase tablosu henüz oluşturulmamış. docs/sql/free_games.sql dosyasını çalıştırın.",
                },
                503,
            );
        }
        console.error("[cron/free-games] Fatal error:", err);
        return respond({ error: "Internal Server Error" }, 500);
    }
}
