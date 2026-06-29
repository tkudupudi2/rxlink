import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { AccountType } from "@/lib/supabase/types";

const PROFILE_TABLES: Record<AccountType, string> = {
  doctor: "doctor_profiles",
  patient: "patient_profiles",
  pharmacy: "pharmacy_profiles",
  diagnostic: "diagnostic_profiles",
  supplier: "supplier_profiles",
};

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { accountTypes, profileData } = (await req.json()) as {
    accountTypes: AccountType[];
    profileData?: Record<string, Record<string, unknown>>;
  };

  if (!accountTypes || accountTypes.length === 0) {
    return NextResponse.json(
      { error: "At least one account type required" },
      { status: 400 }
    );
  }

  const supabase = createServerSupabaseClient();
  const activeType = accountTypes[0];

  // Determine user name from profile data
  const userName =
    (profileData?.patient as Record<string, unknown>)?.full_name as string ||
    (profileData?.doctor as Record<string, unknown>)?.full_name as string ||
    session.user.name ||
    "";

  // Update user record
  const { error: updateError } = await supabase
    .from("users")
    .update({
      account_types: accountTypes,
      active_account_type: activeType,
      name: userName,
      phone: (profileData?.[activeType] as Record<string, unknown>)?.phone as string || null,
    })
    .eq("auth0_id", session.user.sub);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  // Get user id for profile creation
  const { data: user } = await supabase
    .from("users")
    .select("id")
    .eq("auth0_id", session.user.sub)
    .single();

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Create/update profile records for each selected type
  for (const type of accountTypes) {
    const table = PROFILE_TABLES[type];
    const formData = profileData?.[type] || {};

    const { data: existing } = await supabase
      .from(table)
      .select("id")
      .eq("user_id", user.id)
      .single();

    // Build profile row from form data
    const profileRow = buildProfileRow(type, user.id, formData);

    if (existing) {
      await supabase.from(table).update(profileRow).eq("id", existing.id);
    } else {
      await supabase.from(table).insert(profileRow);
    }

    // Handle initial stock for pharmacy
    if (type === "pharmacy" && formData.initial_stock) {
      const items = formData.initial_stock as Array<{
        medicine_name: string;
        quantity: string;
        unit_price: string;
      }>;
      const { data: pharmacyProfile } = await supabase
        .from("pharmacy_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (pharmacyProfile) {
        for (const item of items) {
          if (item.medicine_name) {
            await supabase.from("pharmacy_inventory").insert({
              pharmacy_id: pharmacyProfile.id,
              medicine_name: item.medicine_name,
              quantity: parseInt(item.quantity) || 0,
              unit_price: parseFloat(item.unit_price) || 0,
            });
          }
        }
      }
    }

    // Handle initial inventory for supplier
    if (type === "supplier" && formData.initial_inventory) {
      const items = formData.initial_inventory as Array<{
        item_name: string;
        category: string;
        quantity: string;
        unit_price: string;
      }>;
      const { data: supplierProfile } = await supabase
        .from("supplier_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (supplierProfile) {
        for (const item of items) {
          if (item.item_name) {
            await supabase.from("supplier_inventory").insert({
              supplier_id: supplierProfile.id,
              item_name: item.item_name,
              category: item.category || null,
              quantity: parseInt(item.quantity) || 0,
              unit_price: parseFloat(item.unit_price) || 0,
            });
          }
        }
      }
    }
  }

  return NextResponse.json({ activeType });
}

function buildProfileRow(
  type: AccountType,
  userId: string,
  formData: Record<string, unknown>
): Record<string, unknown> {
  const base = { user_id: userId };

  switch (type) {
    case "patient":
      return {
        ...base,
        full_name: formData.full_name || null,
        date_of_birth: formData.date_of_birth || null,
        phone: formData.phone || null,
        email: formData.email || null,
        insurance: formData.insurance || null,
        abha_number: formData.abha_number || null,
      };
    case "doctor":
      return {
        ...base,
        specialty: formData.specialty || null,
        phone: formData.phone || null,
        email: formData.email || null,
        hospital_name: formData.hospital_name || null,
        hospital_address: formData.hospital_address || null,
        insurances_supported: formData.insurances_supported || [],
        timings: formData.timings || null,
      };
    case "pharmacy":
      return {
        ...base,
        store_name: formData.store_name || null,
        address: formData.address || null,
        phone: formData.phone || null,
        email: formData.email || null,
        timings: formData.timings || null,
      };
    case "diagnostic":
      return {
        ...base,
        center_name: formData.center_name || null,
        address: formData.address || null,
        phone: formData.phone || null,
        email: formData.email || null,
        timings: formData.timings || null,
        tests_offered: formData.tests_offered || [],
      };
    case "supplier":
      return {
        ...base,
        company_name: formData.company_name || null,
        address: formData.address || null,
        phone: formData.phone || null,
        email: formData.email || null,
      };
    default:
      return base;
  }
}
