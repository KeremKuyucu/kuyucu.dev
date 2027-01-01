import { NextRequest, NextResponse } from "next/server";
import { runCpiUpdate } from "@/lib/cpi/service";
import { verifyCronSecret } from "@/lib/cron-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

function respond(body: object, status: number) {
    return NextResponse.json(body, {
        status,
        headers: { "Cache-Control": "no-store, max-age=0" },
    });
}

// Ayın 3'ü ile 10'u arasında her gün Vercel Cron çağırır (vercel.json).
export async function GET(req: NextRequest) {
    if (!verifyCronSecret(req.headers.get("authorization"), process.env.CRON_SECRET)) {
        return respond({ error: "Unauthorized" }, 401);
    }

    const result = await runCpiUpdate();
    if (result.success) console.log("[cron/cpi]", JSON.stringify(result));
    else console.error("[cron/cpi]", JSON.stringify(result));
    return respond(result, result.success ? 200 : 502);
}
