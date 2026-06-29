"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WeeklyTimingsInput } from "./weekly-timings";
import { MultiSelectWithOther } from "./multi-select-with-other";
import type { WeeklyTimings } from "@/lib/supabase/types";

export const SPECIALTIES = [
  "General Medicine",
  "Cardiology",
  "Dermatology",
  "ENT",
  "Gastroenterology",
  "Gynecology",
  "Nephrology",
  "Neurology",
  "Oncology",
  "Ophthalmology",
  "Orthopedics",
  "Pediatrics",
  "Psychiatry",
  "Pulmonology",
  "Radiology",
  "Urology",
  "Other",
];

export const INDIAN_INSURANCES = [
  "Star Health",
  "HDFC ERGO",
  "ICICI Lombard",
  "Bajaj Allianz",
  "Niva Bupa",
  "New India Assurance",
  "Care Health",
  "Aditya Birla Health",
  "Tata AIG",
  "Manipal Cigna",
  "SBI Health",
  "Oriental Insurance",
  "United India Insurance",
  "CGHS",
  "ECHS",
  "Ayushman Bharat (PMJAY)",
];

export interface DoctorFormData {
  full_name: string;
  phone: string;
  email: string;
  hospital_name: string;
  hospital_address: string;
  specialty: string;
  insurances_supported: string[];
  timings: WeeklyTimings;
}

interface DoctorFormProps {
  data: DoctorFormData;
  onChange: (data: DoctorFormData) => void;
}

export function DoctorForm({ data, onChange }: DoctorFormProps) {
  const set = (field: keyof DoctorFormData, value: string) =>
    onChange({ ...data, [field]: value });

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="full_name">Full Name *</Label>
        <Input
          id="full_name"
          value={data.full_name}
          onChange={(e) => set("full_name", e.target.value)}
          placeholder="Dr. Full Name"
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
            placeholder="doctor@hospital.com"
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="hospital_name">Hospital / Clinic Name *</Label>
        <Input
          id="hospital_name"
          value={data.hospital_name}
          onChange={(e) => set("hospital_name", e.target.value)}
          placeholder="Apollo Hospital"
          required
        />
      </div>

      <div>
        <Label htmlFor="hospital_address">Hospital Address *</Label>
        <Input
          id="hospital_address"
          value={data.hospital_address}
          onChange={(e) => set("hospital_address", e.target.value)}
          placeholder="123 Medical Lane, City"
          required
        />
      </div>

      <div>
        <Label htmlFor="specialty">Specialty *</Label>
        <select
          id="specialty"
          value={data.specialty}
          onChange={(e) => set("specialty", e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          required
        >
          <option value="">Select specialty...</option>
          {SPECIALTIES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <MultiSelectWithOther
        label="Insurances Supported"
        options={INDIAN_INSURANCES}
        value={data.insurances_supported}
        onChange={(v) => onChange({ ...data, insurances_supported: v })}
      />

      <WeeklyTimingsInput
        value={data.timings}
        onChange={(t) => onChange({ ...data, timings: t })}
      />
    </div>
  );
}
