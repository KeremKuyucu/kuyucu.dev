import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import {
    addAppInfo,
    addRootScalars,
    extractRequiredId,
    extractRequiredString,
    getCorsHeaders,
    isPlainObject,
    jsonByteLength,
    MAX_METADATA_STRING_LENGTH,
    readJsonBodyWithLimit,
    sanitizeMetadata,
    type JsonObject,
} from "@/lib/public-api";

const RATE_LIMIT_MAX_REQUESTS = 30;
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const MAX_BODY_BYTES = 32 * 1024; // 32 KB
const MAX_METADATA_BYTES = 8 * 1024; // 8 KB
const CLIENT_TIME_KEYS = ["timestamp", "client_timestamp"];

/** Accepts an object or a JSON string; any other text is kept under `raw`. */
function parseMetadata(metadata: unknown): JsonObject {
    if (isPlainObject(metadata)) return sanitizeMetadata(metadata);
    if (typeof metadata !== "string") return {};
    try {
        const decoded: unknown = JSON.parse(metadata);
        if (isPlainObject(decoded)) return sanitizeMetadata(decoded);
    } catch {
        // Not JSON
    }
    return { raw: metadata.slice(0, MAX_METADATA_STRING_LENGTH) };
}

export async function POST(request: Request) {
    const origin = request.headers.get("origin");
    const corsHeaders = getCorsHeaders(origin);

    const ipAddress = getClientIp(request);
    const rateResult = checkRateLimit(
        `error_logs_api_${ipAddress}`,
        RATE_LIMIT_MAX_REQUESTS,
        RATE_LIMIT_WINDOW_MS
    );

    const responseHeaders: Record<string, string> = {
        ...corsHeaders,
        "X-RateLimit-Limit": rateResult.limit.toString(),
        "X-RateLimit-Remaining": rateResult.remaining.toString(),
        "X-RateLimit-Reset": rateResult.resetAt.toString(),
    };

    if (!rateResult.allowed) {
        return NextResponse.json(
            { error: "Too many requests" },
            {
                status: 429,
                headers: {
                    ...responseHeaders,
                    "Retry-After": rateResult.retryAfter.toString(),
                },
            }
        );
    }

    try {
        const bodyResult = await readJsonBodyWithLimit(request, MAX_BODY_BYTES);
        if (!bodyResult.ok) {
            return NextResponse.json(
                { error: bodyResult.error },
                { status: bodyResult.status, headers: responseHeaders }
            );
        }

        const {
            uid,
            event,
            platform,
            app,
            app_name,
            message,
            stackTrace,
            stack_trace,
            metadata,
            app_version,
            is_debug,
            ...rest
        } = bodyResult.data;

        const cleanUid = extractRequiredId(uid, 200);
        const cleanEvent = extractRequiredString(event, 150);
        const cleanPlatform = extractRequiredString(platform, 50);
        const cleanApp =
            extractRequiredString(app, 100) ?? extractRequiredString(app_name, 100);
        const cleanMessage =
            typeof message === "string" && message.trim().length > 0
                ? message.slice(0, 5000)
                : null;

        // Required fields
        if (!cleanUid || !cleanEvent || !cleanPlatform || !cleanApp || !cleanMessage) {
            return NextResponse.json(
                { error: "Missing required fields (uid, event, platform, app, message)" },
                {
                    status: 400,
                    headers: responseHeaders,
                }
            );
        }

        const safeStackTrace =
            typeof stackTrace === "string" && stackTrace.length > 0
                ? stackTrace.slice(0, 10000)
                : typeof stack_trace === "string" && stack_trace.length > 0
                    ? stack_trace.slice(0, 10000)
                    : null;

        const userAgent = (request.headers.get("user-agent") || "unknown").slice(0, 500);

        const parsedMetadata = parseMetadata(metadata);
        addRootScalars(parsedMetadata, rest, CLIENT_TIME_KEYS);
        addAppInfo(parsedMetadata, app_version, is_debug);

        // The server's created_at is the only time kept
        for (const key of CLIENT_TIME_KEYS) delete parsedMetadata[key];

        const hasMetadata = Object.keys(parsedMetadata).length > 0;
        if (hasMetadata && jsonByteLength(parsedMetadata) > MAX_METADATA_BYTES) {
            return NextResponse.json(
                { error: "Metadata payload too large" },
                { status: 413, headers: responseHeaders }
            );
        }

        const { error: dbError } = await createAdminClient()
            .from("app_error_logs")
            .insert({
                uid: cleanUid,
                app_name: cleanApp,
                platform: cleanPlatform,
                event: cleanEvent,
                message: cleanMessage,
                stack_trace: safeStackTrace,
                ip_address: ipAddress.slice(0, 150),
                user_agent: userAgent,
                ...(hasMetadata && { metadata: parsedMetadata }),
            });

        if (dbError) {
            console.error("Supabase app_error_logs insert error:", dbError);
            return NextResponse.json(
                { error: "Failed to save error log" },
                {
                    status: 500,
                    headers: responseHeaders,
                }
            );
        }

        return NextResponse.json(
            { success: true },
            {
                status: 201,
                headers: responseHeaders,
            }
        );
    } catch (error) {
        console.error("Error Logs API error:", error);

        return NextResponse.json(
            { error: "Internal Server Error" },
            {
                status: 500,
                headers: responseHeaders,
            }
        );
    }
}

export async function OPTIONS(request: Request) {
    const origin = request.headers.get("origin");

    return new NextResponse(null, {
        status: 200,
        headers: getCorsHeaders(origin),
    });
}

/*
================================================================================
 📖 ERROR LOGS API DOKÜMANTASYONU (AGENT & DEVELOPER REHBERİ)
================================================================================

Bu endpoint, mobil/web uygulamalarından (Flutter TelemetryService.sendError vb.) gelen
hata, çökme (crash) ve istisna (exception) raporlarını toplar.

📍 ENDPOINT BİLGİSİ:
  - URL: https://kuyucu.dev/api/error-logs
  - Metot     : POST
  - Başlıklar : Content-Type: application/json
  - CORS      : kuyucu.dev ve alt alan adları desteklenir.

--------------------------------------------------------------------------------
📥 REQUEST BODY (JSON ŞEMASI):
--------------------------------------------------------------------------------
{
  "uid": "string",          // [ZORUNLU] Cihaz veya kullanıcı UID'si
  "app": "string",          // [ZORUNLU] Uygulama adı ("geogame" vb.) ("app_name" de geçerlidir)
  "platform": "string",     // [ZORUNLU] Platform adı ("android", "ios", "web", "windows" vb.)
  "event": "string",        // [ZORUNLU] Hata kategorisi / olay adı (Örn: "auth_exception", "api_timeout")
  "message": "string",      // [ZORUNLU] Hata mesajı (max 5000 karakter)
  "stackTrace": "string",   // [OPSİYONEL] Stack trace / çağrı yığını ("stack_trace" de geçerlidir)
  "metadata": object,       // [OPSİYONEL] Ekstra bağlam objesi veya JSON dizesi
  "app_version": "string",  // [OPSİYONEL] Uygulama versiyonu (metadata.app_version olarak kaydedilir)
  "is_debug": boolean       // [OPSİYONEL] Debug modu (metadata.is_debug olarak kaydedilir)
}
*/