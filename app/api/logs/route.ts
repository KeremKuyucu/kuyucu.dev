import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import {
  addAppInfo,
  addRootScalars,
  extractRequiredId,
  extractRequiredString,
  getCorsHeaders,
  isPlainObject,
  jsonByteLength,
  readJsonBodyWithLimit,
  sanitizeMetadata,
} from '@/lib/public-api';

const RATE_LIMIT_MAX_REQUESTS = 60;
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const MAX_BODY_BYTES = 16 * 1024; // 16 KB
const MAX_METADATA_BYTES = 4 * 1024; // 4 KB

function safeDecodeUriComponent(raw: string | null): string | null {
  if (!raw) return null;
  try {
    return decodeURIComponent(raw).slice(0, 100);
  } catch {
    return raw.slice(0, 100);
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  const ipAddress = getClientIp(request);
  const rateResult = checkRateLimit(
    `logs_api_${ipAddress}`,
    RATE_LIMIT_MAX_REQUESTS,
    RATE_LIMIT_WINDOW_MS
  );

  const responseHeaders: Record<string, string> = {
    ...corsHeaders,
    'X-RateLimit-Limit': rateResult.limit.toString(),
    'X-RateLimit-Remaining': rateResult.remaining.toString(),
    'X-RateLimit-Reset': rateResult.resetAt.toString(),
  };

  if (!rateResult.allowed) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: {
          ...responseHeaders,
          'Retry-After': rateResult.retryAfter.toString(),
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
      app_version,
      is_debug,
      metadata,
      ...additionalData
    } = bodyResult.data;

    const cleanUid = extractRequiredId(uid, 200);
    const cleanEvent = extractRequiredString(event, 150);
    const cleanPlatform = extractRequiredString(platform, 50);
    const cleanApp =
      extractRequiredString(app, 100) ?? extractRequiredString(app_name, 100);

    // Validate required fields
    if (!cleanUid || !cleanEvent || !cleanPlatform || !cleanApp) {
      return NextResponse.json(
        { error: 'Missing required fields (uid, event, platform, app)' },
        { status: 400, headers: responseHeaders }
      );
    }

    const userAgent = (request.headers.get('user-agent') || 'unknown').slice(0, 500);

    // Extract Geo headers provided by Vercel or Cloudflare
    const geoCountryRaw =
      request.headers.get('x-vercel-ip-country') ||
      request.headers.get('cf-ipcountry') ||
      null;
    const geoCountry = geoCountryRaw ? geoCountryRaw.trim().slice(0, 16) : null;
    const geoCity = safeDecodeUriComponent(request.headers.get('x-vercel-ip-city'));
    const geoRegionRaw = request.headers.get('x-vercel-ip-country-region');
    const geoRegion = geoRegionRaw ? geoRegionRaw.trim().slice(0, 50) : null;

    // Collect bounded metadata (metadata object, bounded scalar additionalData, app_version, is_debug, geo)
    const extraMetadata = isPlainObject(metadata) ? sanitizeMetadata(metadata) : {};
    addRootScalars(extraMetadata, additionalData);

    if (geoCountry && !extraMetadata.country) {
      extraMetadata.country = geoCountry;
    }
    if (geoCity && !extraMetadata.city) {
      extraMetadata.city = geoCity;
    }
    if (geoRegion && !extraMetadata.region) {
      extraMetadata.region = geoRegion;
    }

    addAppInfo(extraMetadata, app_version, is_debug);

    const hasExtraMetadata = Object.keys(extraMetadata).length > 0;
    if (hasExtraMetadata && jsonByteLength(extraMetadata) > MAX_METADATA_BYTES) {
      return NextResponse.json(
        { error: 'Metadata payload too large' },
        { status: 413, headers: responseHeaders }
      );
    }

    const { error: dbError } = await createAdminClient()
      .from('app_logs')
      .insert({
        uid: cleanUid,
        event: cleanEvent,
        platform: cleanPlatform,
        app_name: cleanApp,
        ip_address: ipAddress.slice(0, 150),
        user_agent: userAgent,
        metadata: hasExtraMetadata ? extraMetadata : null,
      });

    if (dbError) {
      console.error('Supabase insert error:', dbError);
      return NextResponse.json(
        { error: 'Failed to insert log' },
        { status: 500, headers: responseHeaders }
      );
    }

    return NextResponse.json(
      { success: true },
      { status: 201, headers: responseHeaders }
    );
  } catch (e) {
    console.error('API Log error:', e);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500, headers: responseHeaders }
    );
  }
}

// Optionally, handle OPTIONS request for CORS if the flutter app makes preflight requests
export async function OPTIONS(request: Request) {
  const origin = request.headers.get('origin');
  return new NextResponse(null, {
    status: 200,
    headers: getCorsHeaders(origin),
  });
}

/*
================================================================================
 📖 TELEMETRY & APP LOGS API DOKÜMANTASYONU (AGENT & DEVELOPER REHBERİ)
================================================================================

Bu endpoint, mobil/web uygulamalarından (Flutter TelemetryService vb.) veya arka plan servislerinden gelen
analitik, telemetri ve olay (event) loglarını toplar.

📍 ENDPOINT BİLGİSİ:
  - URL: https://kuyucu.dev/api/logs
  - Metot     : POST
  - Başlıklar : Content-Type: application/json
  - CORS      : kuyucu.dev ve alt alan adları desteklenir.

--------------------------------------------------------------------------------
📥 REQUEST BODY (JSON ŞEMASI):
--------------------------------------------------------------------------------
Aşağıdaki 4 alan zorunludur:

{
  "uid": "string",          // [ZORUNLU] Cihaz veya kullanıcıya özel benzersiz ID (UUID / User ID)
  "event": "string",        // [ZORUNLU] Olay adı (Örn: "app_opened", "level_completed", "score_updated")
  "platform": "string",     // [ZORUNLU] Çalıştığı platform ("android", "ios", "web", "windows", "macos", "linux")
  "app": "string",          // [ZORUNLU] Uygulama adı veya tanımlayıcısı (Örn: "geogame", "portfolio") ("app_name" de kabul edilir)
  "app_version": "string",  // [OPSİYONEL] Uygulama sürümü (Örn: "1.6.17+23") -> metadata'ya eklenir
  "is_debug": boolean,      // [OPSİYONEL] Debug modu (true/false) -> metadata'ya eklenir
  ...additionalData         // [OPSİYONEL] Diğer dinamik event alanları (metadata objesine toplanır)
}

* Not: IP Adresi (ip_address) ve Tarayıcı/Cihaz bilgisi (user_agent) istek başlıklarından (headers)
  sunucu tarafından otomatik olarak ayrıştırılıp veritabanına eklenir.

--------------------------------------------------------------------------------
📤 YANIT (RESPONSE) FORMATLARI:
--------------------------------------------------------------------------------
- 201 Created:
    { "success": true }

- 400 Bad Request (Eksik parametre):
    { "error": "Missing required fields (uid, event, platform, app)" }

- 500 Internal Server Error (Sunucu veya veritabanı hatası):
    { "error": "Internal Server Error" }
*/
