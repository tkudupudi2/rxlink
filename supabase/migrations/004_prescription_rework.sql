-- 004_prescription_rework.sql
-- Adds negotiation/bartering system for prescription quotes

-- Per-item pricing in a pharmacy quote
CREATE TABLE IF NOT EXISTS prescription_quote_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid NOT NULL REFERENCES prescription_quotes(id) ON DELETE CASCADE,
  prescription_item_id uuid NOT NULL REFERENCES prescription_items(id) ON DELETE CASCADE,
  unit_price numeric NOT NULL DEFAULT 0,
  available boolean NOT NULL DEFAULT true
);

-- Negotiation history: tracks every offer/counter-offer per quote item
CREATE TABLE IF NOT EXISTS negotiation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid NOT NULL REFERENCES prescription_quotes(id) ON DELETE CASCADE,
  prescription_item_id uuid NOT NULL REFERENCES prescription_items(id) ON DELETE CASCADE,
  offered_by uuid NOT NULL REFERENCES users(id),
  offered_price numeric NOT NULL,
  action text NOT NULL DEFAULT 'offer',  -- 'offer', 'counter', 'accept', 'reject'
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Add per-item patient status to prescription_items
ALTER TABLE prescription_items ADD COLUMN IF NOT EXISTS item_status text NOT NULL DEFAULT 'needed';
-- valid values: 'needed', 'purchased_elsewhere', 'not_needed'

-- Add negotiation state to prescription_quotes
ALTER TABLE prescription_quotes ADD COLUMN IF NOT EXISTS last_action_by uuid REFERENCES users(id);
ALTER TABLE prescription_quotes ADD COLUMN IF NOT EXISTS negotiation_status text NOT NULL DEFAULT 'pending';
-- valid values: 'pending', 'countered', 'accepted', 'rejected', 'confirmed'

-- Indexes
CREATE INDEX IF NOT EXISTS idx_negotiation_history_quote ON negotiation_history(quote_id);
CREATE INDEX IF NOT EXISTS idx_prescription_quote_items_quote ON prescription_quote_items(quote_id);

-- Disable RLS for dev
ALTER TABLE prescription_quote_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE negotiation_history DISABLE ROW LEVEL SECURITY;
