"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, User } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Patient {
  id: string;
  user?: { name: string; email: string };
  date_of_birth?: string;
  blood_type?: string;
}

export function PatientSearch({
  patients,
  doctorId,
}: {
  patients: Patient[];
  doctorId: string;
}) {
  const [query, setQuery] = useState("");

  const filtered = patients.filter((p) => {
    const name = p.user?.name?.toLowerCase() || "";
    const email = p.user?.email?.toLowerCase() || "";
    return name.includes(query.toLowerCase()) || email.includes(query.toLowerCase());
  });

  return (
    <div>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search patients..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">
            {patients.length === 0
              ? "No patients yet. Create a prescription or appointment to add patients."
              : "No patients match your search."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {filtered.map((patient) => (
            <Link
              key={patient.id}
              href={`/dashboard/doctor/patients/${patient.id}`}
              className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="w-10 h-10 bg-[#0891B2]/10 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-semibold text-[#0891B2]">
                  {patient.user?.name
                    ?.split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2) || "?"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  {patient.user?.name || "Unknown"}
                </p>
                <p className="text-xs text-gray-500">
                  {patient.user?.email || ""}
                </p>
              </div>
              {patient.blood_type && (
                <span className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded-full font-medium">
                  {patient.blood_type}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
