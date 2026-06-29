"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WeeklyTimingsInput } from "./weekly-timings";
import { MultiSelectWithOther } from "./multi-select-with-other";
import type { WeeklyTimings } from "@/lib/supabase/types";

export const COMMON_TESTS = [
  "Complete Blood Count (CBC)",
  "Lipid Profile",
  "Liver Function Test (LFT)",
  "Kidney Function Test (KFT)",
  "Thyroid Function Test",
  "Blood Sugar (Fasting/PP)",
  "HbA1c",
  "Urine Routine",
  "ECG",
  "X-Ray",
  "Ultrasound",
  "CT Scan",
  "MRI",
  "2D Echo",
  "Treadmill Test (TMT)",
  "Vitamin D",
  "Vitamin B12",
  "Iron Studies",
  "Dengue Test",
  "Malaria Test",
  "COVID RT-PCR",
  "Allergy Panel",
  "Hormonal Panel",
];

export interface DiagnosticFormData {
  center_name: string;
  address: string;
  phone: string;
  email: string;
  timings: WeeklyTimings;
  tests_offered: string[];
}

interface DiagnosticFormProps {
  data: DiagnosticFormData;
  onChange: (data: DiagnosticFormData) => void;
}

export function DiagnosticForm({ data, onChange }: DiagnosticFormProps) {
  const set = (field: keyof DiagnosticFormData, value: string) =>
    onChange({ ...data, [field]: value });

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="center_name">Center Name *</Label>
        <Input
          id="center_name"
          value={data.center_name}
          onChange={(e) => set("center_name", e.target.value)}
          placeholder="Dr. Lal PathLabs"
          required
        />
      </div>

      <div>
        <Label htmlFor="address">Address *</Label>
        <Input
          id="address"
          value={data.address}
          onChange={(e) => set("address", e.target.value)}
          placeholder="789 Health Street, City"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            type="tel"
            value={data.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="+91 98765 43210"
            required
          />
        </div>
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={data.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="lab@example.com"
            required
          />
        </div>
      </div>

      <WeeklyTimingsInput
        value={data.timings}
        onChange={(t) => onChange({ ...data, timings: t })}
      />

      <MultiSelectWithOther
        label="Tests Offered *"
        options={COMMON_TESTS}
        value={data.tests_offered}
        onChange={(v) => onChange({ ...data, tests_offered: v })}
      />
    </div>
  );
}
