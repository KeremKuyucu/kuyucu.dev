import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { validateSession } from "@/lib/server-utils";
import {
    isMissingTableError,
    runBseuAnnouncementCheck,
} from "@/lib/bseu-announcements/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const RESPONSE_HEADERS: HeadersInit = {
    "Cache-Control": "no-store, max-age=0",
};

function verifyCronSecret(authHeader: string | null, secret: string | undefined): boolean {
    if (!authHeader || !secret) return false;
    const expected = `Bearer ${secret.trim()}`;
    if (authHeader.length !== expected.length) return false;
    return timingSafeEqual(Buffer.from(authHeader), Buffer.from(expected));
}

async function handleCronRequest(req: NextRequest) {
    const authHeader = req.headers.get("authorization");
    const isCronAuthorized = verifyCronSecret(authHeader, process.env.CRON_SECRET);
    const isAdminAuthorized = isCronAuthorized ? false : await validateSession(req);

    if (!isCronAuthorized && !isAdminAuthorized) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401, headers: RESPONSE_HEADERS },
        );
    }

    try {
        const result = await runBseuAnnouncementCheck({ notify: true });
        return NextResponse.json(result, {
            status: result.errors.length === 0 ? 200 : 207,
            headers: RESPONSE_HEADERS,
        });
    } catch (err) {
        if (isMissingTableError(err)) {
            return NextResponse.json(
                {
                    error:
                        "Supabase tabloları henüz oluşturulmamış. docs/sql/bseu_announcements.sql dosyasını çalıştırın.",
                },
                { status: 503, headers: RESPONSE_HEADERS },
            );
        }
        console.error("[cron/bseu-announcements] Fatal error:", err);
        return NextResponse.json(
            {
                error: err instanceof Error ? err.message : "Internal Server Error",
            },
            { status: 500, headers: RESPONSE_HEADERS },
        );
    }
}

export async function GET(req: NextRequest) {
    return handleCronRequest(req);
}

export async function POST(req: NextRequest) {
    return handleCronRequest(req);
}
