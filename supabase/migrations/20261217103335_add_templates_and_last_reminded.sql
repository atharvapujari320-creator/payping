/*
# Add Reminder Center support: templates table + last reminded tracking

1. New Tables
- `templates`
  - `id` (uuid, primary key, default generated)
  - `key` (text, unique, not null) — stable identifier: 'friendly_heads_up', 'due_today', 'overdue_followup'
  - `name` (text, not null) — display name shown in the UI
  - `subject` (text, not null) — email subject line, supports placeholders
  - `body` (text, not null) — message body, supports {client_name}, {amount}, {invoice_number}, {due_date}
  - `updated_at` (timestamptz, default now)

2. Seed Data
- Insert the 3 default reminder templates (Friendly Heads-Up, Due Today, Overdue Follow-Up) with polite copy and dynamic placeholders. Guarded so it only seeds when the table is empty.

3. Modified Tables
- `invoices`: add `last_reminded_at` (timestamptz, nullable) — records when a reminder was last sent for the invoice, shown as "Last Reminded" in the dashboard.

4. Security
- Enable RLS on `templates`; grant SELECT/UPDATE to `anon` + `authenticated` (single-tenant, no sign-in), matching the invoices table.
- Grant SELECT on `templates` includes INSERT/DELETE policy absence by design: users edit the seeded rows, never add/remove them.
- Add SELECT + UPDATE policies with USING (true) — intentionally shared single-tenant data.
- Grant SELECT + UPDATE (not INSERT/DELETE) on templates since the app only edits existing rows.
- Add UPDATE of `last_reminded_at` on invoices via existing full-CRUD grants.

5. Notes
- No destructive operations; new nullable column only.
*/

CREATE TABLE IF NOT EXISTS templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  name text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

GRANT SELECT, UPDATE ON templates TO anon, authenticated;

DROP POLICY IF EXISTS "templates_select" ON templates;
CREATE POLICY "templates_select" ON templates
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "templates_update" ON templates;
CREATE POLICY "templates_update" ON templates
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM templates LIMIT 1) THEN
    INSERT INTO templates (key, name, subject, body) VALUES
      (
        'friendly_heads_up',
        'Friendly Heads-Up',
        'Friendly reminder: invoice {invoice_number} for {amount} is due on {due_date}',
        E'Hi {client_name},\n\nJust a friendly heads-up that invoice {invoice_number} for {amount} is due on {due_date}.\n\nNo action needed right now — just wanted to make sure it''s on your radar. If you''ve already scheduled payment, thank you!\n\nWarm regards,\n{{sender_name}}'
      ),
      (
        'due_today',
        'Due Today',
        'Invoice {invoice_number} for {amount} is due today',
        E'Hi {client_name},\n\nA quick reminder that invoice {invoice_number} for {amount} is due today, {due_date}.\n\nIf you''ve already sent the payment, please disregard this note — and thank you! If you need a copy of the invoice or payment details, just reply to this message.\n\nThank you,\n{{sender_name}}'
      ),
      (
        'overdue_followup',
        'Overdue Follow-Up',
        'Follow-up: invoice {invoice_number} for {amount} is now overdue',
        E'Hi {client_name},\n\nI hope you''re doing well. I wanted to follow up on invoice {invoice_number} for {amount}, which was due on {due_date} and is now past due.\n\nIf the payment has already been made, I apologize for the overlap and thank you! Otherwise, could you let me know when I can expect it? I''m happy to resend the invoice or discuss a payment plan if that helps.\n\nThank you for your business.\n\nBest regards,\n{{sender_name}}'
      );
  END IF;
END $$;

ALTER TABLE invoices
  ADD COLUMN IF NOT EXISTS last_reminded_at timestamptz;
