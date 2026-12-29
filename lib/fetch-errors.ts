const NEVER_CONNECTED = new Set([
    "ECONNREFUSED",
    "ENOTFOUND",
    "EAI_AGAIN",
    "EHOSTUNREACH",
    "ENETUNREACH",
    "UND_ERR_CONNECT_TIMEOUT",
]);

/** The low-level code of a failed fetch, e.g. "ECONNREFUSED". Never contains the URL. */
export function fetchErrorCode(err: unknown): string {
    if (!(err instanceof Error)) return "unknown";
    const code = (err.cause as { code?: unknown } | undefined)?.code;
    return typeof code === "string" ? code : err.name;
}

/** True when the connection was never made, so the request cannot have been processed. */
export function neverConnected(err: unknown): boolean {
    return NEVER_CONNECTED.has(fetchErrorCode(err));
}
