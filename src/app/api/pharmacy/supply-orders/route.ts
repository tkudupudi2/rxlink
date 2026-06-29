import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { pharmacy_id, supplier_id, items, notes } = await req.json();

  if (!pharmacy_id || !supplier_id || !items || items.length === 0) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  const { data: order, error: orderError } = await supabase
    .from("supply_orders")
    .insert({
      pharmacy_id,
      supplier_id,
      notes: notes || null,
      status: "pending",
    })
    .select()
    .single();

  if (orderError) {
    return NextResponse.json({ error: orderError.message }, { status: 500 });
  }

  const orderItems = items.map((item: { item_name: string; quantity: number; unit_price: number }) => ({
    order_id: order.id,
    item_name: item.item_name,
    quantity: item.quantity,
    unit_price: item.unit_price,
  }));

  const { error: itemsError } = await supabase
    .from("supply_order_items")
    .insert(orderItems);

  if (itemsError) {
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  return NextResponse.json(order);
}
