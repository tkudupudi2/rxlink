export type AccountType = "doctor" | "patient" | "pharmacy" | "diagnostic" | "supplier";

export interface User {
  id: string;
  auth0_id: string;
  email: string;
  name: string;
  phone: string | null;
  account_types: AccountType[];
  active_account_type: AccountType | null;
  city: string | null;
  zip_code: string | null;
  created_at: string;
}

export interface DoctorProfile {
  id: string;
  user_id: string;
  specialty: string | null;
  license_number: string | null;
  clinic_name: string | null;
  phone: string | null;
  email: string | null;
  hospital_name: string | null;
  hospital_address: string | null;
  insurances_supported: string[];
  timings: WeeklyTimings | null;
}

export interface PatientProfile {
  id: string;
  user_id: string;
  date_of_birth: string | null;
  blood_type: string | null;
  allergies: string[] | null;
  phone: string | null;
  email: string | null;
  full_name: string | null;
  insurance: string | null;
  abha_number: string | null;
}

export interface PharmacyProfile {
  id: string;
  user_id: string;
  store_name: string | null;
  license_number: string | null;
  address: string | null;
  city: string | null;
  zip_code: string | null;
  phone: string | null;
  email: string | null;
  timings: WeeklyTimings | null;
}

export interface DiagnosticProfile {
  id: string;
  user_id: string;
  center_name: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  timings: WeeklyTimings | null;
  tests_offered: string[];
}

export interface SupplierProfile {
  id: string;
  user_id: string;
  company_name: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
}

export interface TimeRange {
  start: string;
  end: string;
}

export type WeeklyTimings = {
  [day in "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun"]?: TimeRange[];
};

export interface Appointment {
  id: string;
  doctor_id: string;
  patient_id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: "scheduled" | "completed" | "cancelled";
  notes: string | null;
  created_at: string;
}

export interface Prescription {
  id: string;
  doctor_id: string;
  patient_id: string;
  status: "pending" | "accepted" | "declined" | "fulfilled";
  created_at: string;
}

export interface PrescriptionItem {
  id: string;
  prescription_id: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes: string | null;
  item_status: "needed" | "purchased_elsewhere" | "not_needed";
}

export interface PrescriptionQuote {
  id: string;
  prescription_id: string;
  pharmacy_id: string;
  total_price: number;
  status: "pending" | "accepted" | "declined";
  negotiation_status: "pending" | "countered" | "accepted" | "rejected" | "confirmed";
  last_action_by: string | null;
  created_at: string;
}

export interface PrescriptionQuoteItem {
  id: string;
  quote_id: string;
  prescription_item_id: string;
  unit_price: number;
  available: boolean;
}

export interface NegotiationHistory {
  id: string;
  quote_id: string;
  prescription_item_id: string;
  offered_by: string;
  offered_price: number;
  action: "offer" | "counter" | "accept" | "reject";
  created_at: string;
}

export interface PharmacyInventory {
  id: string;
  pharmacy_id: string;
  medicine_name: string;
  quantity: number;
  unit_price: number;
  last_restocked: string;
}

export interface PatientNote {
  id: string;
  doctor_id: string;
  patient_id: string;
  content: string;
  created_at: string;
}

export interface LabReport {
  id: string;
  patient_id: string;
  doctor_id: string;
  title: string;
  file_url: string | null;
  status: "pending" | "uploaded" | "reviewed";
  created_at: string;
}

export interface SupplierInventory {
  id: string;
  supplier_id: string;
  item_name: string;
  category: string | null;
  quantity: number;
  unit_price: number;
  last_restocked: string;
}

export interface LabOrder {
  id: string;
  doctor_id: string;
  patient_id: string;
  diagnostic_center_id: string;
  tests: string[];
  status: "pending" | "in_progress" | "completed";
  notes: string | null;
  created_at: string;
}

export interface SupplyOrder {
  id: string;
  pharmacy_id: string;
  supplier_id: string;
  status: "pending" | "accepted" | "fulfilled" | "declined";
  notes: string | null;
  created_at: string;
}

export interface SupplyOrderItem {
  id: string;
  order_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
}
