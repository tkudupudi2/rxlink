import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { appointmentId, action, scheduled_at } = await req.json();

  if (!appointmentId || !action) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  if (action === "complete") {
    const { error } = await supabase
      .from("appointments")
      .update({ status: "completed" })
      .eq("id", appointmentId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else if (action === "cancel") {
    const { error } = await supabase
      .from("appointments")
      .update({ status: "cancelled" })
      .eq("id", appointmentId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else if (action === "reschedule") {
    if (!scheduled_at) {
      return NextResponse.json({ error: "New time required" }, { status: 400 });
    }

    const { error } = await supabase
      .from("appointments")
      .update({ scheduled_at })
      .eq("id", appointmentId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
