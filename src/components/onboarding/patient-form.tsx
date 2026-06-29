"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface PatientFormData {
  full_name: string;
  date_of_birth: string;
  phone: string;
  email: string;
  insurance: string;
  abha_number: string;
  existing_records: string;
}

interface PatientFormProps {
  data: PatientFormData;
  onChange: (data: PatientFormData) => void;
}

export function PatientForm({ data, onChange }: PatientFormProps) {
  const set = (field: keyof PatientFormData, value: string) =>
    onChange({ ...data, [field]: value });

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="full_name">Full Name *</Label>
        <Input
          id="full_name"
          value={data.full_name}
          onChange={(e) => set("full_name", e.target.value)}
          placeholder="Enter your full name"
          required
        />
      </div>

      <div>
        <Label htmlFor="dob">Date of Birth *</Label>
        <Input
          id="dob"
          type="date"
          value={data.date_of_birth}
          onChange={(e) => set("date_of_birth", e.target.value)}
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
            placeholder="you@example.com"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="insurance">Insurance (Optional)</Label>
          <Input
            id="insurance"
            value={data.insurance}
            onChange={(e) => set("insurance", e.target.value)}
            placeholder="Insurance provider name"
          />
        </div>
        <div>
          <Label htmlFor="abha">ABHA Number (Optional)</Label>
          <Input
            id="abha"
            value={data.abha_number}
            onChange={(e) => set("abha_number", e.target.value)}
            placeholder="14-digit ABHA number"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="records">Existing Prescriptions / Lab Reports (Optional)</Label>
        <Textarea
          id="records"
          value={data.existing_records}
          onChange={(e) => set("existing_records", e.target.value)}
          placeholder="Paste or describe any existing prescriptions or lab reports..."
          rows={4}
        />
      </div>
    </div>
  );
}
