import { NextResponse } from "next/server";
import { apps } from "@/app/data/auth-apps";
import { countAppData, deleteAccount } from "@/lib/account/app-data";
import { getRequestUser } from "@/lib/account/request-user";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** Number of stored records per app for the signed-in user. */
export async function GET(request: Request) {
  try {
    const db = createAdminClient();
    const user = await getRequestUser(db, request);
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const entries = await Promise.all(
      apps.map(async ({ id }) => [id, await countAppData(db, id, user.id)] as const)
    );
    return NextResponse.json({ records: Object.fromEntries(entries) });
  } catch (error) {
    console.error("Account summary failed:", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

/** Permanently deletes the signed-in user's account and all of their data. */
export async function DELETE(request: Request) {
  try {
    const db = createAdminClient();
    const user = await getRequestUser(db, request);
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    // Deleting an admin would cascade into the admin panel and finance tables.
    const { data: admin, error: adminError } = await db
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (adminError) throw new Error(`Admin check failed: ${adminError.message}`);
    if (admin) {
      return NextResponse.json({ error: "admin_account" }, { status: 403 });
    }

    await deleteAccount(db, user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Account deletion failed:", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
