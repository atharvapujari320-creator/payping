import type { InvoiceStatus } from '@/lib/invoices';

const styles: Record<InvoiceStatus, string> = {
  overdue: 'bg-red-100 text-red-700 border border-red-200',
  pending: 'bg-amber-100 text-amber-700 border border-amber-200',
  paid: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
};

const labels: Record<InvoiceStatus, string> = {
  overdue: 'Overdue',
  pending: 'Pending',
  paid: 'Paid',
};

export default function StatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
