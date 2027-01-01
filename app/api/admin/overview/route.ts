import { NextResponse } from "next/server";
import { validateSession } from "@/lib/server-utils";
import { createAdminClient } from "@/lib/supabase/admin";

/** Sidebar badges and the Overview screen, in one query. */
export async function GET(request: Request) {
    if (!(await validateSession(request))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await createAdminClient().rpc("admin_overview");
    if (error) {
        console.error("Overview GET error:", error);
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }

    return NextResponse.json(data);
}
