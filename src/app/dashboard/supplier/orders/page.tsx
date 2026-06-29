import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SupplyOrdersList } from "@/components/supplier/supply-orders";

export default async function SupplierOrdersPage() {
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

  const { data: orders } = await supabase
    .from("supply_orders")
    .select(
      "*, items:supply_order_items(*), pharmacy:pharmacy_profiles(store_name, user:users(name, email))"
    )
    .eq("supplier_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Supply Orders</h1>
        <p className="text-gray-500">Manage orders from pharmacies</p>
      </div>
      <SupplyOrdersList orders={orders || []} supplierId={profile.id} />
    </div>
  );
}
