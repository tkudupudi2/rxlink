import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DoctorSchedule } from "@/components/doctor/schedule";

export default async function DoctorHomePage() {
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

  const { data: appointments } = await supabase
    .from("appointments")
    .select(
      "*, patient:patient_profiles(*, user:users(name, email))"
    )
    .eq("doctor_id", doctorProfile.id)
    .order("scheduled_at", { ascending: true });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Schedule</h1>
        <p className="text-gray-500">Manage your appointments</p>
      </div>
      <DoctorSchedule
        appointments={appointments || []}
        doctorId={doctorProfile.id}
      />
    </div>
  );
}
