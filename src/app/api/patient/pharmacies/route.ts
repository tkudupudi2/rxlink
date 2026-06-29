import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServerSupabaseClient();

  // Get all pharmacy profiles
  const { data: pharmacyProfiles } = await supabase
    .from("pharmacy_profiles")
    .select("*, user:users(name)");

  if (!pharmacyProfiles || pharmacyProfiles.length === 0) {
    return NextResponse.json({ pharmacies: [] });
  }

  // Simulate prices and distances
  const pharmacies = pharmacyProfiles.map((ph) => {
    const basePrice = 15 + Math.random() * 80;
    const itemCount = 1 + Math.floor(Math.random() * 4);
    return {
      id: ph.id,
      storeName: ph.store_name || ph.user?.name || "Unknown Pharmacy",
      totalPrice: Math.round(basePrice * itemCount * 100) / 100,
      distance: Math.round((1 + Math.random() * 14) * 10) / 10,
      address: ph.address || "Address not provided",
    };
  });

  // Sort by distance
  pharmacies.sort((a, b) => a.distance - b.distance);

  return NextResponse.json({ pharmacies });
}
