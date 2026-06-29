import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { item_id, item_status } = await req.json();

  if (!item_id || !item_status) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const validStatuses = ["needed", "purchased_elsewhere", "not_needed"];
  if (!validStatuses.includes(item_status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  const { error } = await supabase
    .from("prescription_items")
    .update({ item_status })
    .eq("id", item_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
