import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { FlaskConical } from "lucide-react";

export default async function LabReportsPage() {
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

  const { data: reports } = await supabase
    .from("lab_reports")
    .select("*, doctor:doctor_profiles(*, user:users(name))")
    .eq("patient_id", patientProfile.id)
    .order("created_at", { ascending: false });

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    uploaded: "bg-blue-100 text-blue-700",
    reviewed: "bg-green-100 text-green-700",
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Lab Reports</h1>
        <p className="text-gray-500">Your diagnostic test results</p>
      </div>

      {!reports || reports.length === 0 ? (
        <div className="text-center py-16">
          <FlaskConical className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No lab reports yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Lab reports from diagnostic centers will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report: any) => (
            <div
              key={report.id}
              className="bg-white rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{report.title}</p>
                  <p className="text-sm text-gray-500">
                    Dr. {report.doctor?.user?.name || "Unknown"} ·{" "}
                    {format(new Date(report.created_at), "MMM d, yyyy")}
                  </p>
                </div>
                <Badge
                  className={statusColor[report.status] || "bg-gray-100"}
                  variant="secondary"
                >
                  {report.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
