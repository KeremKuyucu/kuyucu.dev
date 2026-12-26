import type { SupabaseClient, User } from "@supabase/supabase-js";
import { extractAuthToken } from "@/lib/server-utils";

/**
 * Resolves the signed-in user from the Authorization header only. Cookies are
 * ignored on purpose, so another site cannot trigger a deletion (CSRF).
 */
export async function getRequestUser(
  db: SupabaseClient,
  request: Request
): Promise<User | null> {
  const token = extractAuthToken(request);
  if (!token) return null;

  const { data, error } = await db.auth.getUser(token);
  return error ? null : data.user;
}
