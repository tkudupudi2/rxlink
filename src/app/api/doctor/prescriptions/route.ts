import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { doctorId, patientId, items } = await req.json();

  const supabase = createServerSupabaseClient();

  // Create prescription
  const { data: prescription, error: rxError } = await supabase
    .from("prescriptions")
    .insert({
      doctor_id: doctorId,
      patient_id: patientId,
      status: "pending",
    })
    .select()
    .single();

  if (rxError || !prescription) {
    return NextResponse.json(
      { error: rxError?.message || "Failed to create prescription" },
      { status: 500 }
    );
  }

  // Create prescription items
  const itemsWithRxId = items.map((item: any) => ({
    ...item,
    prescription_id: prescription.id,
  }));

  const { error: itemsError } = await supabase
    .from("prescription_items")
    .insert(itemsWithRxId);

  if (itemsError) {
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  return NextResponse.json(prescription);
}
