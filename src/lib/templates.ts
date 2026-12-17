import { formatMoney } from './format';
import type { Invoice } from './invoices';

export interface ReminderTemplate {
  id: string;
  key: string;
  name: string;
  subject: string;
  body: string;
  updated_at: string;
}

const STORAGE_KEY = 'payping_templates_v1';

const DEFAULT_TEMPLATES: Omit<ReminderTemplate, 'id' | 'updated_at'>[] = [
  {
    key: 'friendly_heads_up',
    name: 'Friendly Heads-Up',
    subject: 'Friendly reminder: invoice {invoice_number} for {amount} is due on {due_date}',
    body: 'Hi {client_name},\n\nJust a friendly heads-up that invoice {invoice_number} for {amount} is due on {due_date}.\n\nNo action needed right now — just wanted to make sure it\'s on your radar. If you\'ve already scheduled payment, thank you!\n\nWarm regards,\n{{sender_name}}',
  },
  {
    key: 'due_today',
    name: 'Due Today',
    subject: 'Invoice {invoice_number} for {amount} is due today',
    body: 'Hi {client_name},\n\nA quick reminder that invoice {invoice_number} for {amount} is due today, {due_date}.\n\nIf you\'ve already sent the payment, please disregard this note — and thank you! If you need a copy of the invoice or payment details, just reply to this message.\n\nThank you,\n{{sender_name}}',
  },
  {
    key: 'overdue_followup',
    name: 'Overdue Follow-Up',
    subject: 'Follow-up: invoice {invoice_number} for {amount} is now overdue',
    body: 'Hi {client_name},\n\nI hope you\'re doing well. I wanted to follow up on invoice {invoice_number} for {amount}, which was due on {due_date} and is now past due.\n\nIf the payment has already been made, I apologize for the overlap and thank you! Otherwise, could you let me know when I can expect it? I\'m happy to resend the invoice or discuss a payment plan if that helps.\n\nThank you for your business.\n\nBest regards,\n{{sender_name}}',
  },
];

const KEY_ORDER = ['friendly_heads_up', 'due_today', 'overdue_followup'];

function seedDefaults(): ReminderTemplate[] {
  const now = new Date().toISOString();
  return DEFAULT_TEMPLATES.map((t) => ({ ...t, id: crypto.randomUUID(), updated_at: now }));
}

export function getTemplates(): ReminderTemplate[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as ReminderTemplate[];
    } catch {
      // fall through to reseed on corrupt data
    }
  }
  const seeded = seedDefaults();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

export function saveTemplate(
  id: string,
  fields: { subject: string; body: string }
): void {
  const templates = getTemplates().map((t) =>
    t.id === id ? { ...t, ...fields, updated_at: new Date().toISOString() } : t
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
}

export function renderTemplate(text: string, invoice: Invoice): string {
  return text
    .replace(/\{client_name\}/g, invoice.client_name)
    .replace(/\{amount\}/g, formatMoney(Number(invoice.amount)))
    .replace(/\{invoice_number\}/g, invoice.invoice_number || '—')
    .replace(/\{due_date\}/g, invoice.due_date);
}
