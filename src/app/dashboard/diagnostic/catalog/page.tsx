import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { TestCatalog } from "@/components/diagnostic/test-catalog";

export default async function DiagnosticCatalogPage() {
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

  return (
    <div className="p-8">
      <TestCatalog
        tests={profile.tests_offered || []}
        diagnosticId={profile.id}
      />
    </div>
  );
}
