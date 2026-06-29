import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Package, Boxes, ShoppingCart, CheckCircle2 } from "lucide-react";

export default async function SupplierPage() {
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
    .select("id")
    .eq("supplier_id", profile.id);

  const { data: orders } = await supabase
    .from("supply_orders")
    .select("id, status")
    .eq("supplier_id", profile.id);

  const totalItems = inventory?.length || 0;
  const totalOrders = orders?.length || 0;
  const pendingOrders = orders?.filter((o) => o.status === "pending").length || 0;
  const fulfilledOrders = orders?.filter((o) => o.status === "fulfilled").length || 0;

  const stats = [
    { label: "Inventory Items", value: totalItems, icon: Boxes, color: "text-[#0891B2]", bg: "bg-[#0891B2]/10" },
    { label: "Total Orders", value: totalOrders, icon: ShoppingCart, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Pending", value: pendingOrders, icon: Package, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Fulfilled", value: fulfilledOrders, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
  ];

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">{profile.company_name || "Surgical Supplier"}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className={`w-10 h-10 ${stat.bg} rounded-lg flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
