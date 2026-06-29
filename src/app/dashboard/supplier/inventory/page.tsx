import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SupplierInventoryManager } from "@/components/supplier/inventory-manager";

export default async function SupplierInventoryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const supabase = createServerSupabaseClient();

  const { data: profile } = await supabase
    .from("supplier_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!profile) {
    return (
      <div className="p-8">
        <p className="text-gray-500">Supplier profile not found.</p>
      </div>
    );
  }

  const { data: inventory } = await supabase
    .from("supplier_inventory")
    .select("*")
    .eq("supplier_id", profile.id)
    .order("item_name", { ascending: true });

  return (
    <div className="p-8">
      <SupplierInventoryManager
        inventory={inventory || []}
        supplierId={profile.id}
      />
    </div>
  );
}
