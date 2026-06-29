import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin } from "lucide-react";

export default async function PatientAppointmentsPage() {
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

  const { data: appointments } = await supabase
    .from("appointments")
    .select("*, doctor:doctor_profiles(*, user:users(name, email))")
    .eq("patient_id", patientProfile.id)
    .order("scheduled_at", { ascending: false });

  const upcoming = (appointments || []).filter(
    (a) => a.status === "scheduled" && new Date(a.scheduled_at) >= new Date()
  );
  const past = (appointments || []).filter(
    (a) => a.status !== "scheduled" || new Date(a.scheduled_at) < new Date()
  );

  const statusColor: Record<string, string> = {
    scheduled: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  const renderAppointment = (a: (typeof appointments extends (infer T)[] | null ? T : never)) => (
    <div
      key={a.id}
      className="bg-white rounded-xl border border-gray-200 p-4"
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-semibold text-gray-900">
            {a.doctor?.user?.name || "Doctor"}
          </p>
          <p className="text-sm text-gray-500">{a.doctor?.specialty}</p>
        </div>
        <Badge className={statusColor[a.status] || "bg-gray-100"} variant="secondary">
          {a.status}
        </Badge>
      </div>

      <div className="space-y-1 text-sm text-gray-500">
        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {format(new Date(a.scheduled_at), "EEEE, MMM d, yyyy")}
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {format(new Date(a.scheduled_at), "h:mm a")} · {a.duration_minutes}min
        </div>
        {a.doctor?.hospital_name && (
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {a.doctor.hospital_name}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
        <p className="text-gray-500">Your upcoming and past appointments</p>
      </div>

      {upcoming.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Upcoming</h2>
          <div className="space-y-3">
            {upcoming.map(renderAppointment)}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Past</h2>
          <div className="space-y-3">
            {past.map(renderAppointment)}
          </div>
        </div>
      )}

      {(!appointments || appointments.length === 0) && (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No appointments yet.</p>
        </div>
      )}
    </div>
  );
}
