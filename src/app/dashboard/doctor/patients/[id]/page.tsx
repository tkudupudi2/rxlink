import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PatientDetail } from "@/components/doctor/patient-detail";

export default async function PatientDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const supabase = createServerSupabaseClient();

  const { data: doctorProfile } = await supabase
    .from("doctor_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!doctorProfile) redirect("/dashboard/doctor");

  const { data: patient } = await supabase
    .from("patient_profiles")
    .select("*, user:users(name, email)")
    .eq("id", params.id)
    .single();

  if (!patient) {
    return (
      <div className="p-8">
        <p className="text-gray-500">Patient not found.</p>
      </div>
    );
  }

  const { data: prescriptions } = await supabase
    .from("prescriptions")
    .select("*, items:prescription_items(*)")
    .eq("doctor_id", doctorProfile.id)
    .eq("patient_id", params.id)
    .order("created_at", { ascending: false });

  const { data: notes } = await supabase
    .from("patient_notes")
    .select("*")
    .eq("doctor_id", doctorProfile.id)
    .eq("patient_id", params.id)
    .order("created_at", { ascending: false });

  const { data: labReports } = await supabase
    .from("lab_reports")
    .select("*")
    .eq("doctor_id", doctorProfile.id)
    .eq("patient_id", params.id)
    .order("created_at", { ascending: false });

  const { data: labOrders } = await supabase
    .from("lab_orders")
    .select("*, diagnostic:diagnostic_profiles(center_name, user:users(name, email))")
    .eq("doctor_id", doctorProfile.id)
    .eq("patient_id", params.id)
    .order("created_at", { ascending: false });

  const { data: diagnosticCenters } = await supabase
    .from("diagnostic_profiles")
    .select("id, center_name, tests_offered, user:users(name, email)");

  return (
    <div className="p-8">
      <PatientDetail
        patient={patient}
        prescriptions={prescriptions || []}
        notes={notes || []}
        labReports={labReports || []}
        labOrders={labOrders || []}
        diagnosticCenters={diagnosticCenters || []}
        doctorId={doctorProfile.id}
      />
    </div>
  );
}
