import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LabOrdersList } from "@/components/diagnostic/lab-orders";

export default async function DiagnosticOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const supabase = createServerSupabaseClient();

  const { data: profile } = await supabase
    .from("diagnostic_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!profile) {
    return (
      <div className="p-8">
        <p className="text-gray-500">Diagnostic profile not found.</p>
      </div>
    );
  }

  const { data: orders } = await supabase
    .from("lab_orders")
    .select(
      "*, doctor:doctor_profiles(specialty, user:users(name, email)), patient:patient_profiles(full_name, user:users(name, email))"
    )
    .eq("diagnostic_center_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Lab Orders</h1>
        <p className="text-gray-500">Manage incoming lab test orders</p>
      </div>
      <LabOrdersList orders={orders || []} diagnosticId={profile.id} />
    </div>
  );
}
