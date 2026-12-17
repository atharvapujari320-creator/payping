/*
# Create invoices table for PayPing

1. New Tables
- `invoices`
  - `id` (uuid, primary key, default generated)
  - `client_name` (text, not null) — client who owes the invoice
  - `email` (text, not null) — contact email for reminders
  - `phone` (text, nullable) — phone / WhatsApp number
  - `invoice_number` (text, nullable) — optional user-facing invoice reference
  - `amount` (numeric(12,2), not null) — invoice amount
  - `due_date` (date, not null) — payment due date
  - `status` (text, not null, default 'pending') — one of 'overdue', 'pending', 'paid'
  - `created_at` (timestamptz, default now)

2. Seed Data
- Insert 5 realistic sample invoices with relative dates (some overdue, some due soon, some paid) so the dashboard looks populated on first load. Seeding is guarded so it only runs when the table is empty.

3. Security
- Enable RLS on `invoices`.
- Grant SELECT/INSERT/UPDATE/DELETE to `anon` + `authenticated` (single-tenant app, no sign-in).
- Allow anon + authenticated full CRUD because this is an intentionally shared, single-tenant tool.
- Add indexes on `status` and `due_date` for fast filtering.
*/

CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  email text NOT NULL,
  phone text,
  invoice_number text,
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  due_date date NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('overdue', 'pending', 'paid')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices (status);
CREATE INDEX IF NOT EXISTS idx_invoices_due_date ON invoices (due_date);

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON invoices TO anon, authenticated;

DROP POLICY IF EXISTS "invoices_select" ON invoices;
CREATE POLICY "invoices_select" ON invoices
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "invoices_insert" ON invoices;
CREATE POLICY "invoices_insert" ON invoices
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "invoices_update" ON invoices;
CREATE POLICY "invoices_update" ON invoices
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "invoices_delete" ON invoices;
CREATE POLICY "invoices_delete" ON invoices
FOR DELETE TO anon, authenticated USING (true);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM invoices LIMIT 1) THEN
    INSERT INTO invoices (client_name, email, phone, invoice_number, amount, due_date, status) VALUES
      ('Acme Design Studio', 'accounts@acmedesign.com', '+1 415 555 0132', 'INV-0041', 2450.00, CURRENT_DATE - 12, 'overdue'),
      ('Northwind Media', 'billing@northwindmedia.co', '+1 212 555 0188', 'INV-0042', 1180.50, CURRENT_DATE - 3, 'overdue'),
      ('Harbor Point Dental', 'office@harborpointdental.com', '+1 503 555 0177', 'INV-0043', 890.00, CURRENT_DATE + 4, 'pending'),
      ('Summit Legal Group', 'ap@summitlegal.com', '+1 303 555 0154', NULL, 3600.00, CURRENT_DATE + 6, 'pending'),
      ('Cedar & Co. Interiors', 'hello@cedarandco.studio', '+1 206 555 0121', 'INV-0039', 1750.00, CURRENT_DATE - 8, 'paid');
  END IF;
END $$;
