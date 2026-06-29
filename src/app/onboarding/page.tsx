"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Stethoscope,
  Pill,
  Building2,
  Microscope,
  Package,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountType } from "@/lib/supabase/types";
import { PatientForm, type PatientFormData } from "@/components/onboarding/patient-form";
import { DoctorForm, type DoctorFormData } from "@/components/onboarding/doctor-form";
import { PharmacyForm, type PharmacyFormData } from "@/components/onboarding/pharmacy-form";
import { DiagnosticForm, type DiagnosticFormData } from "@/components/onboarding/diagnostic-form";
import { SupplierForm, type SupplierFormData } from "@/components/onboarding/supplier-form";

const ACCOUNT_TYPES: {
  type: AccountType;
  label: string;
  desc: string;
  icon: React.ElementType;
}[] = [
  {
    type: "doctor",
    label: "Doctor",
    desc: "Create prescriptions, manage patients and schedules",
    icon: Stethoscope,
  },
  {
    type: "patient",
    label: "Patient",
    desc: "Receive prescriptions, choose pharmacies, track health",
    icon: Pill,
  },
  {
    type: "pharmacy",
    label: "Pharmacy",
    desc: "Manage inventory, fulfill prescription orders",
    icon: Building2,
  },
  {
    type: "diagnostic",
    label: "Diagnostic Center",
    desc: "Process lab orders and upload reports",
    icon: Microscope,
  },
  {
    type: "supplier",
    label: "Surgical Supplier",
    desc: "Manage surgical inventory and supply orders",
    icon: Package,
  },
];

const INITIAL_PATIENT: PatientFormData = {
  full_name: "",
  date_of_birth: "",
  phone: "",
  email: "",
  insurance: "",
  abha_number: "",
  existing_records: "",
};

const INITIAL_DOCTOR: DoctorFormData = {
  full_name: "",
  phone: "",
  email: "",
  hospital_name: "",
  hospital_address: "",
  specialty: "",
  insurances_supported: [],
  timings: {},
};

const INITIAL_PHARMACY: PharmacyFormData = {
  store_name: "",
  address: "",
  phone: "",
  email: "",
  timings: {},
  initial_stock: [],
};

const INITIAL_DIAGNOSTIC: DiagnosticFormData = {
  center_name: "",
  address: "",
  phone: "",
  email: "",
  timings: {},
  tests_offered: [],
};

const INITIAL_SUPPLIER: SupplierFormData = {
  company_name: "",
  address: "",
  phone: "",
  email: "",
  initial_inventory: [],
};

type ProfileForms = {
  patient: PatientFormData;
  doctor: DoctorFormData;
  pharmacy: PharmacyFormData;
  diagnostic: DiagnosticFormData;
  supplier: SupplierFormData;
};

export default function OnboardingPage() {
  const [selected, setSelected] = useState<AccountType[]>([]);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [forms, setForms] = useState<ProfileForms>({
    patient: INITIAL_PATIENT,
    doctor: INITIAL_DOCTOR,
    pharmacy: INITIAL_PHARMACY,
    diagnostic: INITIAL_DIAGNOSTIC,
    supplier: INITIAL_SUPPLIER,
  });
  const router = useRouter();

  const toggle = (type: AccountType) => {
    setSelected((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const totalSteps = selected.length + 1;
  const currentType = step > 0 ? selected[step - 1] : null;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const profileData: Record<string, unknown> = {};
      for (const type of selected) {
        profileData[type] = forms[type];
      }

      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountTypes: selected, profileData }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/dashboard/${data.activeType}`);
      }
    } catch (err) {
      console.error("Onboarding error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step === 0 && selected.length === 0) return;
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const renderFormForType = (type: AccountType) => {
    switch (type) {
      case "patient":
        return (
          <PatientForm
            data={forms.patient}
            onChange={(d) => setForms({ ...forms, patient: d })}
          />
        );
      case "doctor":
        return (
          <DoctorForm
            data={forms.doctor}
            onChange={(d) => setForms({ ...forms, doctor: d })}
          />
        );
      case "pharmacy":
        return (
          <PharmacyForm
            data={forms.pharmacy}
            onChange={(d) => setForms({ ...forms, pharmacy: d })}
          />
        );
      case "diagnostic":
        return (
          <DiagnosticForm
            data={forms.diagnostic}
            onChange={(d) => setForms({ ...forms, diagnostic: d })}
          />
        );
      case "supplier":
        return (
          <SupplierForm
            data={forms.supplier}
            onChange={(d) => setForms({ ...forms, supplier: d })}
          />
        );
    }
  };

  const typeLabel = (type: AccountType) =>
    ACCOUNT_TYPES.find((t) => t.type === type)?.label || type;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        {/* Progress bar */}
        {selected.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
              <span>Step {step + 1} of {totalSteps}</span>
              <span>
                {step === 0
                  ? "Select Account Types"
                  : `${typeLabel(selected[step - 1])} Details`}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className="bg-[#0891B2] h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-[#0891B2] rounded-xl flex items-center justify-center mx-auto mb-4">
            <Pill className="w-7 h-7 text-white" />
          </div>
          {step === 0 ? (
            <>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome to RxLink
              </h1>
              <p className="text-gray-500">
                Choose your account type(s). You can select multiple if needed —
                for example, a doctor who also wants a patient account.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Set up your {typeLabel(currentType!)} profile
              </h1>
              <p className="text-gray-500">
                Fill in your details to complete onboarding.
              </p>
            </>
          )}
        </div>

        {/* Step content */}
        {step === 0 ? (
          <div className="grid gap-3">
            {ACCOUNT_TYPES.map((item) => {
              const isSelected = selected.includes(item.type);
              return (
                <button
                  key={item.type}
                  onClick={() => toggle(item.type)}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                    isSelected
                      ? "border-[#0891B2] bg-[#0891B2]/5"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      isSelected ? "bg-[#0891B2]/10" : "bg-gray-100"
                    }`}
                  >
                    <item.icon
                      className={`w-6 h-6 ${
                        isSelected ? "text-[#0891B2]" : "text-gray-400"
                      }`}
                    />
                  </div>
                  <div className="flex-1">
                    <p
                      className={`font-semibold ${
                        isSelected ? "text-[#0891B2]" : "text-gray-900"
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      isSelected
                        ? "border-[#0891B2] bg-[#0891B2]"
                        : "border-gray-300"
                    }`}
                  >
                    {isSelected && (
                      <svg
                        className="w-3.5 h-3.5 text-white"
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
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-6 max-h-[60vh] overflow-y-auto">
            {currentType && renderFormForType(currentType)}
          </div>
        )}

        {/* Footer buttons */}
        <div className="mt-8 flex items-center justify-between">
          {step > 0 ? (
            <Button
              variant="outline"
              onClick={() => setStep(step - 1)}
              className="h-12 px-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          ) : (
            <div />
          )}
          <Button
            onClick={handleNext}
            disabled={(step === 0 && selected.length === 0) || loading}
            className="bg-[#0891B2] hover:bg-[#0E7490] text-white h-12 px-12 text-base disabled:opacity-50"
          >
            {loading
              ? "Setting up..."
              : step === totalSteps - 1
                ? "Complete Setup"
                : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
