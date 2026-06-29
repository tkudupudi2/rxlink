import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { prescriptionId, pharmacyId, totalPrice } = await req.json();

  const supabase = createServerSupabaseClient();

  // Create a prescription quote
  const { error } = await supabase.from("prescription_quotes").insert({
    prescription_id: prescriptionId,
    pharmacy_id: pharmacyId,
    total_price: totalPrice,
    status: "pending",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
