import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ShoppingCart, IndianRupee, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default async function PharmacyHomePage() {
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

  // Get stats
  const { count: totalOrders } = await supabase
    .from("prescription_quotes")
    .select("*", { count: "exact", head: true })
    .eq("pharmacy_id", pharmacyProfile.id);

  const { count: pendingOrders } = await supabase
    .from("prescription_quotes")
    .select("*", { count: "exact", head: true })
    .eq("pharmacy_id", pharmacyProfile.id)
    .eq("status", "pending");

  const { data: acceptedQuotes } = await supabase
    .from("prescription_quotes")
    .select("total_price")
    .eq("pharmacy_id", pharmacyProfile.id)
    .eq("status", "accepted");

  const totalRevenue = (acceptedQuotes || []).reduce(
    (sum, q) => sum + Number(q.total_price),
    0
  );

  const { count: inventoryCount } = await supabase
    .from("pharmacy_inventory")
    .select("*", { count: "exact", head: true })
    .eq("pharmacy_id", pharmacyProfile.id);

  const stats = [
    {
      title: "Total Orders",
      value: totalOrders || 0,
      icon: ShoppingCart,
      color: "text-blue-600 bg-blue-100",
    },
    {
      title: "Pending Orders",
      value: pendingOrders || 0,
      icon: Clock,
      color: "text-yellow-600 bg-yellow-100",
    },
    {
      title: "Revenue",
      value: `₹${totalRevenue.toFixed(2)}`,
      icon: IndianRupee,
      color: "text-green-600 bg-green-100",
    },
    {
      title: "Inventory Items",
      value: inventoryCount || 0,
      icon: TrendingUp,
      color: "text-purple-600 bg-purple-100",
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {pharmacyProfile.store_name || "Pharmacy Dashboard"}
        </h1>
        <p className="text-gray-500">Monthly business overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}
                >
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
