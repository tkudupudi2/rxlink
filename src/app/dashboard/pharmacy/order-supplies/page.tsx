import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { OrderSupplies } from "@/components/pharmacy/order-supplies";

export default async function PharmacyOrderSuppliesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const supabase = createServerSupabaseClient();

  const { data: profile } = await supabase
    .from("pharmacy_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!profile) {
    return (
      <div className="p-8">
        <p className="text-gray-500">Pharmacy profile not found.</p>
      </div>
    );
  }

  const { data: suppliers } = await supabase
    .from("supplier_profiles")
    .select("id, company_name, user:users(name, email)");

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Order Supplies</h1>
        <p className="text-gray-500">Order surgical supplies and equipment from suppliers</p>
      </div>
      <OrderSupplies
        pharmacyId={profile.id}
        suppliers={suppliers || []}
      />
    </div>
  );
}
