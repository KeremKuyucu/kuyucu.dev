import type { SupabaseClient, User } from "@supabase/supabase-js";

export interface UserDisplay {
    name: string;
    email?: string;
    avatar_url?: string;
}

const USERS_PER_PAGE = 1000;

function fromAuthUser(user: User): UserDisplay {
    const meta = user.user_metadata || {};
    return {
        name:
            meta.full_name ||
            meta.name ||
            meta.display_name ||
            user.email?.split("@")[0] ||
            "Kayıtlı Kullanıcı",
        email: user.email,
        avatar_url: meta.avatar_url,
    };
}

/**
 * Names and avatars by user id, from Supabase Auth and then `profiles`.
 * A failed lookup only leaves names out, so the logs still load.
 */
export async function getUserDisplayMap(supabase: SupabaseClient): Promise<Record<string, UserDisplay>> {
    const [auth, profiles] = await Promise.all([
        supabase.auth.admin.listUsers({ page: 1, perPage: USERS_PER_PAGE }),
        supabase.from("profiles").select("uid, full_name, avatar_url"),
    ]);

    if (auth.error) console.error("Error fetching auth users:", auth.error);
    if (profiles.error) console.error("Error fetching profiles:", profiles.error);

    const users: Record<string, UserDisplay> = {};
    for (const user of auth.data.users) {
        users[user.id] = fromAuthUser(user);
    }

    for (const profile of profiles.data ?? []) {
        if (!profile.uid) continue;
        const known = users[profile.uid];
        if (!known) {
            users[profile.uid] = {
                name: profile.full_name || "Kullanıcı",
                avatar_url: profile.avatar_url,
            };
        } else if (profile.full_name) {
            known.name = profile.full_name;
            if (profile.avatar_url) known.avatar_url = profile.avatar_url;
        }
    }

    return users;
}
