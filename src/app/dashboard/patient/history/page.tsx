import { getCurrentUser } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

export default async function PatientHistoryPage() {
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
      "*, items:prescription_items(*), doctor:doctor_profiles(*, user:users(name)), quote:prescription_quotes(*, pharmacy:pharmacy_profiles(store_name), quote_items:prescription_quote_items(*))"
    )
    .eq("patient_id", patientProfile.id)
    .in("status", ["fulfilled", "declined"])
    .order("created_at", { ascending: false });

  const statusColor: Record<string, string> = {
    accepted: "bg-blue-100 text-blue-700",
    fulfilled: "bg-green-100 text-green-700",
    declined: "bg-red-100 text-red-700",
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Prescription History
        </h1>
        <p className="text-gray-500">Your past prescriptions</p>
      </div>

      {!prescriptions || prescriptions.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No prescription history yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {prescriptions.map((rx: any) => (
            <div
              key={rx.id}
              className="bg-white rounded-xl border border-gray-200 p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">
                    Dr. {rx.doctor?.user?.name || "Unknown"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {format(new Date(rx.created_at), "MMM d, yyyy")}
                  </p>
                </div>
                <Badge
                  className={statusColor[rx.status] || "bg-gray-100"}
                  variant="secondary"
                >
                  {rx.status}
                </Badge>
              </div>

              {rx.items && rx.items.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-3 mb-3">
                  {rx.items.map((item: any) => (
                    <div key={item.id}>
                      <div className="text-sm text-gray-700 flex gap-2">
                        <span className="font-medium">{item.medicine_name}</span>
                        <span className="text-gray-400">
                          {item.dosage} · {item.frequency} · {item.duration}
                        </span>
                      </div>
                      {item.notes && (
                        <p className="text-xs text-gray-400 italic ml-1 mt-0.5">
                          Note: {item.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {rx.quote && rx.quote.length > 0 && (() => {
                const confirmedQuote = rx.quote.find((q: any) => q.negotiation_status === "confirmed") || rx.quote[0];
                return (
                  <div className="text-sm text-gray-500">
                    <p>Pharmacy: {confirmedQuote.pharmacy?.store_name || "Unknown"} · ₹{Number(confirmedQuote.total_price).toFixed(2)}</p>
                    {confirmedQuote.quote_items && confirmedQuote.quote_items.length > 0 && (
                      <div className="mt-1 space-y-0.5">
                        {confirmedQuote.quote_items.filter((qi: any) => qi.available).map((qi: any) => {
                          const rxItem = rx.items?.find((i: any) => i.id === qi.prescription_item_id);
                          return (
                            <div key={qi.id} className="text-xs text-gray-400 flex justify-between">
                              <span>{rxItem?.medicine_name || "Item"}</span>
                              <span>₹{Number(qi.unit_price).toFixed(2)}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
