import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { doctor_id, patient_id, scheduled_at } = await req.json();

  if (!doctor_id || !patient_id || !scheduled_at) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  // Check for conflicts
  const { data: existing } = await supabase
    .from("appointments")
    .select("id")
    .eq("doctor_id", doctor_id)
    .eq("scheduled_at", scheduled_at)
    .eq("status", "scheduled")
    .single();

  if (existing) {
    return NextResponse.json({ error: "Slot already booked" }, { status: 409 });
  }

  const { data, error } = await supabase
    .from("appointments")
    .insert({
      doctor_id,
      patient_id,
      scheduled_at,
      duration_minutes: 30,
      status: "scheduled",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
