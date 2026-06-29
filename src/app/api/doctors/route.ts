import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const specialty = searchParams.get("specialty");

  const supabase = createServerSupabaseClient();

  let query = supabase
    .from("doctor_profiles")
    .select("*, user:users(name, email)");

  if (specialty) {
    query = query.eq("specialty", specialty);
  }

  const { data: doctors, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(doctors || []);
}
