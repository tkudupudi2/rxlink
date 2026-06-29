import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PharmacyOrders } from "@/components/pharmacy/orders";

export default async function PharmacyOrdersPage() {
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

  // Accepted prescriptions available for quoting (not yet fulfilled)
  const { data: availablePrescriptions } = await supabase
    .from("prescriptions")
    .select(
      "*, items:prescription_items(*), patient:patient_profiles(*, user:users(name)), doctor:doctor_profiles(*, user:users(name))"
    )
    .eq("status", "accepted")
    .order("created_at", { ascending: false });

  // This pharmacy's quotes
  const { data: myQuotes } = await supabase
    .from("prescription_quotes")
    .select(
      "*, prescription:prescriptions(*, items:prescription_items(*), patient:patient_profiles(*, user:users(name))), quote_items:prescription_quote_items(*)"
    )
    .eq("pharmacy_id", pharmacyProfile.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Prescriptions & Quotes</h1>
        <p className="text-gray-500">Browse prescriptions and manage your quotes</p>
      </div>
      <PharmacyOrders
        availablePrescriptions={availablePrescriptions || []}
        myQuotes={myQuotes || []}
        pharmacyId={pharmacyProfile.id}
        userId={user.id}
      />
    </div>
  );
}
