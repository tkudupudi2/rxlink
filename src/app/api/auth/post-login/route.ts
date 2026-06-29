import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth0.getSession();
  const baseUrl = req.nextUrl.origin;

  if (!session?.user) {
    return NextResponse.redirect(new URL("/", baseUrl));
  }

  const supabase = createServerSupabaseClient();

  // Upsert user in Supabase
  const auth0Id = session.user.sub;
  const email = session.user.email as string;
  const name = (session.user.name || session.user.nickname || "") as string;

  const { data: existingUser } = await supabase
    .from("users")
    .select("*")
    .eq("auth0_id", auth0Id)
    .single();

  if (!existingUser) {
    await supabase.from("users").insert({
      auth0_id: auth0Id,
      email,
      name,
      account_types: [],
      active_account_type: null,
    });
    return NextResponse.redirect(new URL("/onboarding", baseUrl));
  }

  if (!existingUser.account_types || existingUser.account_types.length === 0) {
    return NextResponse.redirect(new URL("/onboarding", baseUrl));
  }

  const activeType =
    existingUser.active_account_type || existingUser.account_types[0];
  return NextResponse.redirect(new URL(`/dashboard/${activeType}`, baseUrl));
}
