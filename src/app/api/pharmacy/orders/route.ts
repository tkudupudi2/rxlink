import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { quoteId, prescriptionId, status } = await req.json();

  const supabase = createServerSupabaseClient();

  // Update quote status
  const { error: quoteError } = await supabase
    .from("prescription_quotes")
    .update({ status })
    .eq("id", quoteId);

  if (quoteError) {
    return NextResponse.json({ error: quoteError.message }, { status: 500 });
  }

  // If accepted, mark prescription as fulfilled
  if (status === "accepted" && prescriptionId) {
    await supabase
      .from("prescriptions")
      .update({ status: "fulfilled" })
      .eq("id", prescriptionId);
  }

  return NextResponse.json({ ok: true });
}
