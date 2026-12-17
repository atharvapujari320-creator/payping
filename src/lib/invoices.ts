export type InvoiceStatus = 'overdue' | 'pending' | 'paid';

export interface Invoice {
  id: string;
  client_name: string;
  email: string;
  phone: string | null;
  invoice_number: string | null;
  amount: number;
  due_date: string;
  status: InvoiceStatus;
  last_reminded_at: string | null;
  created_at: string;
}

export interface NewInvoice {
  client_name: string;
  email: string;
  phone: string;
  invoice_number: string;
  amount: number;
  due_date: string;
}

const STORAGE_KEY = 'payping_invoices_v1';

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayStr(): string {
  return toLocalDateStr(new Date());
}

function readStore(): Invoice[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Invoice[];
  } catch {
    return [];
  }
}

function writeStore(invoices: Invoice[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
}

export function getInvoices(): Invoice[] {
  return readStore().sort((a, b) => a.due_date.localeCompare(b.due_date));
}

export function addInvoice(input: NewInvoice): void {
  const status: InvoiceStatus = input.due_date < todayStr() ? 'overdue' : 'pending';
  const invoice: Invoice = {
    id: crypto.randomUUID(),
    client_name: input.client_name,
    email: input.email,
    phone: input.phone || null,
    invoice_number: input.invoice_number || null,
    amount: input.amount,
    due_date: input.due_date,
    status,
    last_reminded_at: null,
    created_at: new Date().toISOString(),
  };
  writeStore([invoice, ...readStore()]);
}

export function markInvoicePaid(id: string): void {
  writeStore(readStore().map((i) => (i.id === id ? { ...i, status: 'paid' } : i)));
}

export function deleteInvoice(id: string): void {
  writeStore(readStore().filter((i) => i.id !== id));
}

export function setReminderSent(id: string, when: string): void {
  writeStore(readStore().map((i) => (i.id === id ? { ...i, last_reminded_at: when } : i)));
}
