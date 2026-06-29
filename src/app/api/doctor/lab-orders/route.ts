import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { doctor_id, patient_id, diagnostic_center_id, tests, notes } = await req.json();

  if (!doctor_id || !patient_id || !diagnostic_center_id || !tests || tests.length === 0) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("lab_orders")
    .insert({
      doctor_id,
      patient_id,
      diagnostic_center_id,
      tests,
      notes: notes || null,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
