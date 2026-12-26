import { NextResponse } from "next/server";
import { deleteAppData, isAuthAppId } from "@/lib/account/app-data";
import { getRequestUser } from "@/lib/account/request-user";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** Deletes the signed-in user's data in one app; the account itself is kept. */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ appId: string }> }
) {
  const { appId } = await params;
  if (!isAuthAppId(appId)) {
    return NextResponse.json({ error: "unknown_app" }, { status: 404 });
  }

  try {
    const db = createAdminClient();
    const user = await getRequestUser(db, request);
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    await deleteAppData(db, appId, user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`App data deletion failed (${appId}):`, error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
