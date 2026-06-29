import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PatientSearch } from "@/components/doctor/patient-search";

export default async function PatientDirectoryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const supabase = createServerSupabaseClient();

  const { data: doctorProfile } = await supabase
    .from("doctor_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!doctorProfile) {
    return (
      <div className="p-8">
        <p className="text-gray-500">Doctor profile not found.</p>
      </div>
    );
  }

  // Get unique patients via prescriptions and appointments
  const { data: prescriptionPatients } = await supabase
    .from("prescriptions")
    .select("patient_id, patient:patient_profiles(*, user:users(name, email))")
    .eq("doctor_id", doctorProfile.id);

  const { data: appointmentPatients } = await supabase
    .from("appointments")
    .select("patient_id, patient:patient_profiles(*, user:users(name, email))")
    .eq("doctor_id", doctorProfile.id);

  // Deduplicate patients
  const patientMap = new Map<string, any>();
  [...(prescriptionPatients || []), ...(appointmentPatients || [])].forEach(
    (p) => {
      if (p.patient && !patientMap.has(p.patient_id)) {
        patientMap.set(p.patient_id, p.patient);
      }
    }
  );
  const patients = Array.from(patientMap.values());

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-500">{patients.length} patients</p>
        </div>
      </div>

      <PatientSearch patients={patients} doctorId={doctorProfile.id} />
    </div>
  );
}
