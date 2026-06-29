"use client";

import { SPECIALTIES } from "@/components/onboarding/doctor-form";

interface SpecialtyPickerProps {
  onSelect: (specialty: string) => void;
}

export function SpecialtyPicker({ onSelect }: SpecialtyPickerProps) {
  const specialties = SPECIALTIES.filter((s) => s !== "Other");

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        What type of care are you looking for?
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {specialties.map((specialty) => (
          <button
            key={specialty}
            onClick={() => onSelect(specialty)}
            className="p-4 rounded-xl border-2 border-gray-200 bg-white hover:border-[#0891B2] hover:bg-[#0891B2]/5 transition-all text-left"
          >
            <p className="font-medium text-gray-900 text-sm">{specialty}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
