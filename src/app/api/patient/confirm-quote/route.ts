import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { quote_id } = await req.json();

  if (!quote_id) {
    return NextResponse.json({ error: "Missing quote_id" }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  // Get the quote to find the prescription
  const { data: quote } = await supabase
    .from("prescription_quotes")
    .select("id, prescription_id, negotiation_status")
    .eq("id", quote_id)
    .single();

  if (!quote) {
    return NextResponse.json({ error: "Quote not found" }, { status: 404 });
  }

  if (quote.negotiation_status !== "accepted") {
    return NextResponse.json({ error: "Quote must be accepted before confirming" }, { status: 400 });
  }

  // Confirm this quote
  const { error: confirmError } = await supabase
    .from("prescription_quotes")
    .update({
      negotiation_status: "confirmed",
      status: "accepted",
    })
    .eq("id", quote_id);

  if (confirmError) {
    return NextResponse.json({ error: confirmError.message }, { status: 500 });
  }

  // Reject all other quotes for this prescription
  await supabase
    .from("prescription_quotes")
    .update({
      negotiation_status: "rejected",
      status: "declined",
    })
    .eq("prescription_id", quote.prescription_id)
    .neq("id", quote_id);

  // Fulfill the prescription
  await supabase
    .from("prescriptions")
    .update({ status: "fulfilled" })
    .eq("id", quote.prescription_id);

  return NextResponse.json({ success: true });
}
