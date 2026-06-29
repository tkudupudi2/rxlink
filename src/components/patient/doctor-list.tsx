"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Shield } from "lucide-react";

interface Doctor {
  id: string;
  specialty: string | null;
  hospital_name: string | null;
  hospital_address: string | null;
  insurances_supported: string[];
  timings: Record<string, Array<{ start: string; end: string }>> | null;
  user?: { name: string; email: string };
}

interface DoctorListProps {
  doctors: Doctor[];
  onSelect: (doctor: Doctor) => void;
  onBack: () => void;
  specialty: string;
}

export function DoctorList({ doctors, onSelect, onBack, specialty }: DoctorListProps) {
  if (doctors.length === 0) {
    return (
      <div>
        <Button variant="outline" onClick={onBack} className="mb-4">
          ← Back to specialties
        </Button>
        <div className="text-center py-12">
          <p className="text-gray-500">No doctors found for {specialty}.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          {specialty} Doctors ({doctors.length})
        </h2>
        <Button variant="outline" onClick={onBack}>
          ← Back
        </Button>
      </div>
      <div className="space-y-3">
        {doctors.map((doctor) => (
          <div
            key={doctor.id}
            className="bg-white rounded-xl border border-gray-200 p-4 hover:border-[#0891B2] transition-colors cursor-pointer"
            onClick={() => onSelect(doctor)}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-gray-900">
                  {doctor.user?.name || "Doctor"}
                </p>
                <p className="text-sm text-gray-500">{doctor.specialty}</p>
              </div>
              <Button size="sm" className="bg-[#0891B2] hover:bg-[#0E7490] text-white">
                Book
              </Button>
            </div>

            {doctor.hospital_name && (
              <div className="flex items-center gap-1 mt-2 text-sm text-gray-500">
                <MapPin className="w-3.5 h-3.5" />
                {doctor.hospital_name}
                {doctor.hospital_address && `, ${doctor.hospital_address}`}
              </div>
            )}

            {doctor.timings && Object.keys(doctor.timings).length > 0 && (
              <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
                <Clock className="w-3.5 h-3.5" />
                Available {Object.keys(doctor.timings).length} days/week
              </div>
            )}

            {doctor.insurances_supported && doctor.insurances_supported.length > 0 && (
              <div className="mt-2 flex items-center gap-1 flex-wrap">
                <Shield className="w-3.5 h-3.5 text-gray-400" />
                {doctor.insurances_supported.slice(0, 3).map((ins) => (
                  <Badge key={ins} variant="secondary" className="text-xs">
                    {ins}
                  </Badge>
                ))}
                {doctor.insurances_supported.length > 3 && (
                  <span className="text-xs text-gray-400">
                    +{doctor.insurances_supported.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
