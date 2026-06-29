"use client";

import { useState, useEffect } from "react";
import { SpecialtyPicker } from "@/components/patient/specialty-picker";
import { DoctorList } from "@/components/patient/doctor-list";
import { SlotPicker } from "@/components/patient/slot-picker";

type Step = "specialty" | "doctors" | "slots";

interface Doctor {
  id: string;
  specialty: string | null;
  hospital_name: string | null;
  hospital_address: string | null;
  insurances_supported: string[];
  timings: Record<string, Array<{ start: string; end: string }>> | null;
  user?: { name: string; email: string };
}

export default function BookAppointmentPage() {
  const [step, setStep] = useState<Step>("specialty");
  const [specialty, setSpecialty] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [patientId, setPatientId] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPatient = async () => {
      const res = await fetch("/api/user");
      if (res.ok) {
        const user = await res.json();
        const profileRes = await fetch(`/api/patient/profile?userId=${user.id}`);
        if (profileRes.ok) {
          const profile = await profileRes.json();
          setPatientId(profile.id);
        }
      }
    };
    fetchPatient();
  }, []);

  const handleSpecialtySelect = async (s: string) => {
    setSpecialty(s);
    setLoading(true);
    try {
      const res = await fetch(`/api/doctors?specialty=${encodeURIComponent(s)}`);
      if (res.ok) {
        const data = await res.json();
        setDoctors(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
    setStep("doctors");
  };

  const handleDoctorSelect = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setStep("slots");
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Book Appointment</h1>
        <p className="text-gray-500">Find a doctor and schedule a visit</p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading doctors...</p>
        </div>
      ) : (
        <>
          {step === "specialty" && (
            <SpecialtyPicker onSelect={handleSpecialtySelect} />
          )}
          {step === "doctors" && (
            <DoctorList
              doctors={doctors}
              onSelect={handleDoctorSelect}
              onBack={() => setStep("specialty")}
              specialty={specialty}
            />
          )}
          {step === "slots" && selectedDoctor && (
            <SlotPicker
              doctor={selectedDoctor}
              patientId={patientId}
              onBack={() => setStep("doctors")}
            />
          )}
        </>
      )}
    </div>
  );
}
