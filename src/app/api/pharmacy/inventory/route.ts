import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { pharmacyId, medicine_name, quantity, unit_price } = await req.json();

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("pharmacy_inventory")
    .insert({
      pharmacy_id: pharmacyId,
      medicine_name,
      quantity,
      unit_price,
      last_restocked: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, medicine_name, quantity, unit_price } = await req.json();

  const supabase = createServerSupabaseClient();
  const { error } = await supabase
    .from("pharmacy_inventory")
    .update({
      medicine_name,
      quantity,
      unit_price,
      last_restocked: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await req.json();

  const supabase = createServerSupabaseClient();
  const { error } = await supabase
    .from("pharmacy_inventory")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
