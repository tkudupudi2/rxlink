import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { TestTubes, Clock, CheckCircle2, AlertCircle } from "lucide-react";

export default async function DiagnosticPage() {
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
    .select("id, status")
    .eq("diagnostic_center_id", profile.id);

  const total = orders?.length || 0;
  const pending = orders?.filter((o) => o.status === "pending").length || 0;
  const inProgress = orders?.filter((o) => o.status === "in_progress").length || 0;
  const completed = orders?.filter((o) => o.status === "completed").length || 0;

  const stats = [
    { label: "Total Orders", value: total, icon: TestTubes, color: "text-[#0891B2]", bg: "bg-[#0891B2]/10" },
    { label: "Pending", value: pending, icon: AlertCircle, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "In Progress", value: inProgress, icon: Clock, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Completed", value: completed, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
  ];

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">{profile.center_name || "Diagnostic Center"}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className={`w-10 h-10 ${stat.bg} rounded-lg flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Tests Offered</h2>
        <div className="flex flex-wrap gap-2">
          {(profile.tests_offered || []).map((test: string) => (
            <span
              key={test}
              className="px-3 py-1 rounded-full text-xs font-medium bg-[#0891B2]/10 text-[#0891B2]"
            >
              {test}
            </span>
          ))}
          {(!profile.tests_offered || profile.tests_offered.length === 0) && (
            <p className="text-sm text-gray-400">No tests configured. Go to Test Catalog to add tests.</p>
          )}
        </div>
      </div>
    </div>
  );
}
