import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ActivePrescriptions } from "@/components/patient/active-prescriptions";

export default async function PatientHomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const supabase = createServerSupabaseClient();

  const { data: patientProfile } = await supabase
    .from("patient_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!patientProfile) {
    return (
      <div className="p-8">
        <p className="text-gray-500">Patient profile not found.</p>
      </div>
    );
  }

  const { data: prescriptions } = await supabase
    .from("prescriptions")
    .select(
      "*, items:prescription_items(*), doctor:doctor_profiles(*, user:users(name, email)), quotes:prescription_quotes(*, pharmacy:pharmacy_profiles(store_name, user:users(name)), quote_items:prescription_quote_items(*))"
    )
    .eq("patient_id", patientProfile.id)
    .in("status", ["pending", "accepted"])
    .order("created_at", { ascending: false });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Prescriptions</h1>
        <p className="text-gray-500">
          Review prescriptions, negotiate with pharmacies
        </p>
      </div>
      <ActivePrescriptions
        prescriptions={prescriptions || []}
        patientId={patientProfile.id}
        userId={user.id}
      />
    </div>
  );
}
