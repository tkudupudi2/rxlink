import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/helpers";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user || !user.account_types || user.account_types.length === 0) {
    redirect("/onboarding");
  }

  const activeType = user.active_account_type || user.account_types[0];
  redirect(`/dashboard/${activeType}`);
}
