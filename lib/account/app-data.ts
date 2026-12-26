import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthAppId } from "@/app/data/auth-apps";

interface DataSource {
  table: string;
  userColumn: string;
  /** Extra equality filters, for tables shared between apps. */
  match?: Record<string, string>;
}

const logSources = (appName: AuthAppId): DataSource[] => [
  { table: "app_logs", userColumn: "uid", match: { app_name: appName } },
  { table: "app_error_logs", userColumn: "uid", match: { app_name: appName } },
];

/** Every table holding a user's data, per app. */
const APP_DATA_SOURCES: Record<AuthAppId, DataSource[]> = {
  geogame: [
    { table: "question_logs", userColumn: "user_id" },
    { table: "geogame_mode_stats", userColumn: "user_id" },
    { table: "geogame_country_stats", userColumn: "user_id" },
    { table: "geogame_players", userColumn: "user_id" },
    { table: "feedbacks", userColumn: "user_id", match: { App: "GeoGame" } },
    ...logSources("geogame"),
  ],
  okey_defteri: [
    { table: "okey_games", userColumn: "user_id" },
    ...logSources("okey_defteri"),
  ],
};

/**
 * Tables that deleting the auth user does not clean up: the log tables have no
 * foreign key, and feedbacks only has its user_id set to null.
 * Everything else is removed by ON DELETE CASCADE.
 */
const NON_CASCADING_SOURCES: DataSource[] = [
  { table: "app_logs", userColumn: "uid" },
  { table: "app_error_logs", userColumn: "uid" },
  { table: "feedbacks", userColumn: "user_id" },
];

export function isAuthAppId(value: string): value is AuthAppId {
  return Object.hasOwn(APP_DATA_SOURCES, value);
}

export async function countAppData(
  db: SupabaseClient,
  appId: AuthAppId,
  userId: string
): Promise<number> {
  const counts = await Promise.all(
    APP_DATA_SOURCES[appId].map(async ({ table, userColumn, match = {} }) => {
      const { count, error } = await db
        .from(table)
        .select("*", { count: "exact", head: true })
        .match({ ...match, [userColumn]: userId });
      if (error) throw new Error(`Counting ${table} failed: ${error.message}`);
      return count ?? 0;
    })
  );
  return counts.reduce((sum, count) => sum + count, 0);
}

async function deleteFromSources(
  db: SupabaseClient,
  sources: DataSource[],
  userId: string
): Promise<void> {
  // Not a transaction, but every delete is idempotent, so a retry finishes the job.
  for (const { table, userColumn, match = {} } of sources) {
    const { error } = await db
      .from(table)
      .delete()
      .match({ ...match, [userColumn]: userId });
    if (error) throw new Error(`Deleting from ${table} failed: ${error.message}`);
  }
}

export function deleteAppData(
  db: SupabaseClient,
  appId: AuthAppId,
  userId: string
): Promise<void> {
  return deleteFromSources(db, APP_DATA_SOURCES[appId], userId);
}

export async function deleteAccount(db: SupabaseClient, userId: string): Promise<void> {
  // Must run first: once the user is gone they can no longer sign in to retry.
  await deleteFromSources(db, NON_CASCADING_SOURCES, userId);

  const { error } = await db.auth.admin.deleteUser(userId);
  if (error) throw new Error(`Deleting auth user failed: ${error.message}`);
}
