import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { pharmacy_id, prescription_id, items } = await req.json();

  if (!pharmacy_id || !prescription_id || !items || items.length === 0) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  // Get the pharmacy user id for last_action_by
  const { data: pharmacyProfile } = await supabase
    .from("pharmacy_profiles")
    .select("user_id")
    .eq("id", pharmacy_id)
    .single();

  if (!pharmacyProfile) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }

  // Calculate total price from available items
  const totalPrice = items
    .filter((i: any) => i.available)
    .reduce((sum: number, i: any) => sum + Number(i.unit_price), 0);

  // Create quote
  const { data: quote, error: quoteError } = await supabase
    .from("prescription_quotes")
    .insert({
      prescription_id,
      pharmacy_id,
      total_price: totalPrice,
      status: "pending",
      negotiation_status: "pending",
      last_action_by: pharmacyProfile.user_id,
    })
    .select()
    .single();

  if (quoteError || !quote) {
    return NextResponse.json({ error: quoteError?.message || "Failed to create quote" }, { status: 500 });
  }

  // Create quote items
  const quoteItems = items.map((item: any) => ({
    quote_id: quote.id,
    prescription_item_id: item.prescription_item_id,
    unit_price: Number(item.unit_price) || 0,
    available: item.available !== false,
  }));

  const { error: itemsError } = await supabase
    .from("prescription_quote_items")
    .insert(quoteItems);

  if (itemsError) {
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  // Create negotiation history entries for each item
  const historyEntries = items
    .filter((i: any) => i.available !== false)
    .map((item: any) => ({
      quote_id: quote.id,
      prescription_item_id: item.prescription_item_id,
      offered_by: pharmacyProfile.user_id,
      offered_price: Number(item.unit_price) || 0,
      action: "offer",
    }));

  if (historyEntries.length > 0) {
    await supabase.from("negotiation_history").insert(historyEntries);
  }

  return NextResponse.json(quote);
}
