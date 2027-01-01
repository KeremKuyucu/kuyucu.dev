/** Shared request handling for the public POST endpoints (logs, error-logs, contact). */

export const MAX_METADATA_KEYS = 30;
export const MAX_METADATA_STRING_LENGTH = 500;
const MAX_EXTRA_ROOT_KEYS = 15;
const MAX_METADATA_DEPTH = 3;
const MAX_METADATA_ARRAY_LENGTH = 25;
const MAX_METADATA_KEY_LENGTH = 64;
const MAX_ROOT_SCALAR_STRING_LENGTH = 256;

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | JsonObject;
export type JsonObject = { [key: string]: JsonValue };

export function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getCorsHeaders(origin: string | null): Record<string, string> {
    let allowedOrigin = "https://kuyucu.dev";
    if (origin) {
        try {
            const parsed = new URL(origin);
            if (
                parsed.protocol === "https:" &&
                (parsed.hostname === "kuyucu.dev" || parsed.hostname.endsWith(".kuyucu.dev"))
            ) {
                allowedOrigin = origin;
            }
        } catch {
            // Invalid origin, use default
        }
    }

    return {
        "Access-Control-Allow-Origin": allowedOrigin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        Vary: "Origin",
    };
}

export type ParsedBodyResult =
    | { ok: true; data: Record<string, unknown> }
    | { ok: false; status: 400 | 413; error: string };

const TOO_LARGE: ParsedBodyResult = { ok: false, status: 413, error: "Payload too large" };

/** Reads a JSON object, stopping as soon as the body passes `maxBytes`. */
export async function readJsonBodyWithLimit(
    request: Request,
    maxBytes: number
): Promise<ParsedBodyResult> {
    const declaredLength = Number(request.headers.get("content-length"));
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) return TOO_LARGE;

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    try {
        const reader = request.body?.getReader();
        while (reader) {
            const { done, value } = await reader.read();
            if (done) break;
            totalBytes += value.byteLength;
            if (totalBytes > maxBytes) {
                await reader.cancel().catch(() => undefined);
                return TOO_LARGE;
            }
            chunks.push(value);
        }
    } catch {
        return { ok: false, status: 400, error: "Invalid request body" };
    }

    let parsed: unknown;
    try {
        parsed = JSON.parse(new TextDecoder().decode(Buffer.concat(chunks)));
    } catch {
        return { ok: false, status: 400, error: "Invalid JSON body" };
    }

    if (!isPlainObject(parsed)) {
        return { ok: false, status: 400, error: "JSON body must be an object" };
    }
    return { ok: true, data: parsed };
}

function isAllowedKey(key: string): boolean {
    return key.length > 0 && key.length <= MAX_METADATA_KEY_LENGTH && !FORBIDDEN_KEYS.has(key);
}

function sanitizeJsonValue(value: unknown, depth: number): JsonValue | undefined {
    if (value === null || typeof value === "boolean") return value;
    if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
    if (typeof value === "string") return value.slice(0, MAX_METADATA_STRING_LENGTH);
    if (depth >= MAX_METADATA_DEPTH) return undefined;

    if (Array.isArray(value)) {
        const result: JsonValue[] = [];
        for (const item of value) {
            if (result.length >= MAX_METADATA_ARRAY_LENGTH) break;
            const sanitized = sanitizeJsonValue(item, depth + 1);
            if (sanitized !== undefined) result.push(sanitized);
        }
        return result;
    }

    return isPlainObject(value) ? sanitizeObject(value, depth) : undefined;
}

function sanitizeObject(value: Record<string, unknown>, depth: number): JsonObject {
    const result: JsonObject = {};
    let keyCount = 0;
    for (const [key, nested] of Object.entries(value)) {
        if (keyCount >= MAX_METADATA_KEYS) break;
        if (!isAllowedKey(key)) continue;
        const sanitized = sanitizeJsonValue(nested, depth + 1);
        if (sanitized !== undefined) {
            result[key] = sanitized;
            keyCount += 1;
        }
    }
    return result;
}

/** Keeps a metadata object within the size, depth and key limits. */
export function sanitizeMetadata(metadata: Record<string, unknown>): JsonObject {
    return sanitizeObject(metadata, 0);
}

/** Adds the leftover root fields to `target`; nested values are dropped. */
export function addRootScalars(
    target: JsonObject,
    rest: Record<string, unknown>,
    ignoredKeys: readonly string[] = []
): void {
    let added = 0;
    for (const [key, value] of Object.entries(rest)) {
        if (added >= MAX_EXTRA_ROOT_KEYS || Object.keys(target).length >= MAX_METADATA_KEYS) break;
        if (!isAllowedKey(key) || ignoredKeys.includes(key)) continue;

        if (typeof value === "string") {
            target[key] = value.slice(0, MAX_ROOT_SCALAR_STRING_LENGTH);
        } else if (typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value))) {
            target[key] = value;
        } else {
            continue;
        }
        added += 1;
    }
}

/** Adds `app_version` and `is_debug`, which both log endpoints store in metadata. */
export function addAppInfo(target: JsonObject, appVersion: unknown, isDebug: unknown): void {
    if (typeof appVersion === "string" || (typeof appVersion === "number" && Number.isFinite(appVersion))) {
        target.app_version = String(appVersion).slice(0, 50);
    }
    if (isDebug !== undefined && isDebug !== null) {
        target.is_debug = Boolean(isDebug);
    }
}

export function jsonByteLength(value: JsonObject): number {
    return Buffer.byteLength(JSON.stringify(value), "utf8");
}

export function extractRequiredString(value: unknown, maxLen: number): string | null {
    if (typeof value !== "string") return null;
    return value.trim().slice(0, maxLen) || null;
}

export function extractRequiredId(value: unknown, maxLen: number): string | null {
    if (typeof value === "number" && Number.isFinite(value)) return String(value).slice(0, maxLen);
    return extractRequiredString(value, maxLen);
}
