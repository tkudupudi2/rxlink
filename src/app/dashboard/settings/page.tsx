"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Stethoscope,
  Pill,
  Building2,
  Microscope,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountType } from "@/lib/supabase/types";

const ACCOUNT_TYPES: {
  type: AccountType;
  label: string;
  icon: React.ElementType;
}[] = [
  { type: "doctor", label: "Doctor", icon: Stethoscope },
  { type: "patient", label: "Patient", icon: Pill },
  { type: "pharmacy", label: "Pharmacy", icon: Building2 },
  { type: "diagnostic", label: "Diagnostic Center", icon: Microscope },
  { type: "supplier", label: "Surgical Supplier", icon: Package },
];

export default function SettingsPage() {
  const [currentTypes, setCurrentTypes] = useState<AccountType[]>([]);
  const [selected, setSelected] = useState<AccountType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/user")
      .then((r) => r.json())
      .then((data) => {
        setCurrentTypes(data.account_types || []);
        setSelected(data.account_types || []);
        setLoading(false);
      });
  }, []);

  const toggle = (type: AccountType) => {
    setSelected((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleSave = async () => {
    if (selected.length === 0) return;
    setSaving(true);
    try {
      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountTypes: selected }),
      });
      setCurrentTypes(selected);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const hasChanges =
    JSON.stringify([...selected].sort()) !==
    JSON.stringify([...currentTypes].sort());

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Settings</h1>
      <p className="text-gray-500 mb-8">Manage your account types and profile.</p>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-1">Account Types</h2>
        <p className="text-sm text-gray-500 mb-4">
          Select which portals you want access to. You can have multiple.
        </p>

        <div className="space-y-2">
          {ACCOUNT_TYPES.map((item) => {
            const isSelected = selected.includes(item.type);
            return (
              <button
                key={item.type}
                onClick={() => toggle(item.type)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left ${
                  isSelected
                    ? "border-[#0891B2] bg-[#0891B2]/5"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <item.icon
                  className={`w-5 h-5 ${
                    isSelected ? "text-[#0891B2]" : "text-gray-400"
                  }`}
                />
                <span
                  className={`text-sm font-medium ${
                    isSelected ? "text-[#0891B2]" : "text-gray-700"
                  }`}
                >
                  {item.label}
                </span>
                <div
                  className={`ml-auto w-5 h-5 rounded border flex items-center justify-center ${
                    isSelected
                      ? "border-[#0891B2] bg-[#0891B2]"
                      : "border-gray-300"
                  }`}
                >
                  {isSelected && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {hasChanges && (
          <div className="mt-4 flex justify-end">
            <Button
              onClick={handleSave}
              disabled={selected.length === 0 || saving}
              className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
