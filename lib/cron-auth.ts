import { timingSafeEqual } from "crypto";

/** Checks the `Authorization: Bearer <CRON_SECRET>` header Vercel Cron sends. */
export function verifyCronSecret(
  authHeader: string | null,
  secret: string | undefined
): boolean {
  if (!authHeader || !secret) return false;
  const expected = Buffer.from(`Bearer ${secret.trim()}`);
  const received = Buffer.from(authHeader);
  return received.length === expected.length && timingSafeEqual(received, expected);
}
