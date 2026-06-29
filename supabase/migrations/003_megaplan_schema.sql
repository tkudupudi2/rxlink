-- RxLink Megaplan Schema Changes

-- ========== ALTER EXISTING TABLES ==========

-- Users: add phone
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone text;

-- Doctor profiles: add extended fields
ALTER TABLE doctor_profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE doctor_profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE doctor_profiles ADD COLUMN IF NOT EXISTS hospital_name text;
ALTER TABLE doctor_profiles ADD COLUMN IF NOT EXISTS hospital_address text;
ALTER TABLE doctor_profiles ADD COLUMN IF NOT EXISTS insurances_supported text[] DEFAULT '{}';
ALTER TABLE doctor_profiles ADD COLUMN IF NOT EXISTS timings jsonb;

-- Patient profiles: add extended fields
ALTER TABLE patient_profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE patient_profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE patient_profiles ADD COLUMN IF NOT EXISTS full_name text;
ALTER TABLE patient_profiles ADD COLUMN IF NOT EXISTS insurance text;
ALTER TABLE patient_profiles ADD COLUMN IF NOT EXISTS abha_number text;

-- Pharmacy profiles: add phone, email, timings
ALTER TABLE pharmacy_profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE pharmacy_profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE pharmacy_profiles ADD COLUMN IF NOT EXISTS timings jsonb;

-- Diagnostic profiles: add extended fields
ALTER TABLE diagnostic_profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE diagnostic_profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE diagnostic_profiles ADD COLUMN IF NOT EXISTS timings jsonb;
ALTER TABLE diagnostic_profiles ADD COLUMN IF NOT EXISTS tests_offered text[] DEFAULT '{}';

-- Supplier profiles: add phone, email
ALTER TABLE supplier_profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE supplier_profiles ADD COLUMN IF NOT EXISTS email text;

-- ========== NEW TABLES ==========

-- Supplier inventory
CREATE TABLE IF NOT EXISTS supplier_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
  item_name text NOT NULL,
  category text,
  quantity int NOT NULL DEFAULT 0,
  unit_price numeric NOT NULL DEFAULT 0,
  last_restocked timestamptz NOT NULL DEFAULT now()
);

-- Lab orders (doctor → diagnostic center)
CREATE TABLE IF NOT EXISTS lab_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patient_profiles(id) ON DELETE CASCADE,
  diagnostic_center_id uuid NOT NULL REFERENCES diagnostic_profiles(id) ON DELETE CASCADE,
  tests text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Supply orders (pharmacy → supplier)
CREATE TABLE IF NOT EXISTS supply_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pharmacy_id uuid NOT NULL REFERENCES pharmacy_profiles(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Supply order items
CREATE TABLE IF NOT EXISTS supply_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES supply_orders(id) ON DELETE CASCADE,
  item_name text NOT NULL,
  quantity int NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL DEFAULT 0
);

-- ========== INDEXES ==========

CREATE INDEX IF NOT EXISTS idx_supplier_inventory_supplier ON supplier_inventory(supplier_id);
CREATE INDEX IF NOT EXISTS idx_lab_orders_doctor ON lab_orders(doctor_id);
CREATE INDEX IF NOT EXISTS idx_lab_orders_patient ON lab_orders(patient_id);
CREATE INDEX IF NOT EXISTS idx_lab_orders_diagnostic ON lab_orders(diagnostic_center_id);
CREATE INDEX IF NOT EXISTS idx_lab_orders_status ON lab_orders(status);
CREATE INDEX IF NOT EXISTS idx_supply_orders_pharmacy ON supply_orders(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_supply_orders_supplier ON supply_orders(supplier_id);
CREATE INDEX IF NOT EXISTS idx_supply_order_items_order ON supply_order_items(order_id);

-- ========== DISABLE RLS ON NEW TABLES ==========

ALTER TABLE supplier_inventory DISABLE ROW LEVEL SECURITY;
ALTER TABLE lab_orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE supply_orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE supply_order_items DISABLE ROW LEVEL SECURITY;
