import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { quote_id, action, items } = await req.json();

  if (!quote_id || !action) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const validActions = ["counter", "accept", "reject"];
  if (!validActions.includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  // Get user id
  const { data: user } = await supabase
    .from("users")
    .select("id")
    .eq("auth0_id", session.user.sub)
    .single();

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Check quote exists and is negotiable
  const { data: quote } = await supabase
    .from("prescription_quotes")
    .select("*")
    .eq("id", quote_id)
    .single();

  if (!quote) {
    return NextResponse.json({ error: "Quote not found" }, { status: 404 });
  }

  if (quote.negotiation_status === "confirmed" || quote.negotiation_status === "rejected") {
    return NextResponse.json({ error: "Quote is no longer negotiable" }, { status: 400 });
  }

  if (action === "counter") {
    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Items required for counter-offer" }, { status: 400 });
    }

    // Update quote item prices
    for (const item of items) {
      await supabase
        .from("prescription_quote_items")
        .update({ unit_price: Number(item.unit_price) })
        .eq("quote_id", quote_id)
        .eq("prescription_item_id", item.prescription_item_id);
    }

    // Create negotiation history entries
    const historyEntries = items.map((item: any) => ({
      quote_id,
      prescription_item_id: item.prescription_item_id,
      offered_by: user.id,
      offered_price: Number(item.unit_price),
      action: "counter",
    }));

    await supabase.from("negotiation_history").insert(historyEntries);

    // Recalculate total price
    const { data: quoteItems } = await supabase
      .from("prescription_quote_items")
      .select("unit_price, available")
      .eq("quote_id", quote_id);

    const newTotal = (quoteItems || [])
      .filter((qi: any) => qi.available)
      .reduce((sum: number, qi: any) => sum + Number(qi.unit_price), 0);

    // Update quote
    await supabase
      .from("prescription_quotes")
      .update({
        negotiation_status: "countered",
        last_action_by: user.id,
        total_price: newTotal,
      })
      .eq("id", quote_id);

  } else if (action === "accept") {
    // Get all quote items for history entries
    const { data: quoteItems } = await supabase
      .from("prescription_quote_items")
      .select("prescription_item_id, unit_price")
      .eq("quote_id", quote_id)
      .eq("available", true);

    // Create accept history entries
    const historyEntries = (quoteItems || []).map((qi: any) => ({
      quote_id,
      prescription_item_id: qi.prescription_item_id,
      offered_by: user.id,
      offered_price: Number(qi.unit_price),
      action: "accept",
    }));

    if (historyEntries.length > 0) {
      await supabase.from("negotiation_history").insert(historyEntries);
    }

    await supabase
      .from("prescription_quotes")
      .update({
        negotiation_status: "accepted",
        last_action_by: user.id,
      })
      .eq("id", quote_id);

  } else if (action === "reject") {
    // Create reject history entry
    await supabase.from("negotiation_history").insert({
      quote_id,
      prescription_item_id: "00000000-0000-0000-0000-000000000000",
      offered_by: user.id,
      offered_price: 0,
      action: "reject",
    });

    await supabase
      .from("prescription_quotes")
      .update({
        negotiation_status: "rejected",
        last_action_by: user.id,
        status: "declined",
      })
      .eq("id", quote_id);
  }

  return NextResponse.json({ success: true });
}
