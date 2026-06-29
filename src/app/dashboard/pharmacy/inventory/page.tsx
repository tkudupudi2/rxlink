import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { InventoryManager } from "@/components/pharmacy/inventory-manager";

export default async function PharmacyInventoryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const supabase = createServerSupabaseClient();

  const { data: pharmacyProfile } = await supabase
    .from("pharmacy_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!pharmacyProfile) {
    return (
      <div className="p-8">
        <p className="text-gray-500">Pharmacy profile not found.</p>
      </div>
    );
  }

  const { data: inventory } = await supabase
    .from("pharmacy_inventory")
    .select("*")
    .eq("pharmacy_id", pharmacyProfile.id)
    .order("medicine_name", { ascending: true });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <p className="text-gray-500">Manage your stock</p>
      </div>
      <InventoryManager
        inventory={inventory || []}
        pharmacyId={pharmacyProfile.id}
      />
    </div>
  );
}
