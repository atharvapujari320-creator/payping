import { Bell, Mail, Pencil, Phone, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { Invoice } from '@/lib/invoices';
import { formatDate, formatMoney } from '@/lib/format';
import StatusBadge from './StatusBadge';
import FilterTabs, { type FilterKey } from './FilterTabs';

interface Props {
  invoices: Invoice[];
  filter: FilterKey;
  counts: Record<FilterKey, number>;
  onFilterChange: (key: FilterKey) => void;
  onRemind: (invoice: Invoice) => void;
  onMarkPaid: (id: string) => void;
  onDelete: (id: string) => void;
  onAddFirst: () => void;
}

export default function InvoiceTable({
  invoices,
  filter,
  counts,
  onFilterChange,
  onRemind,
  onMarkPaid,
  onDelete,
  onAddFirst,
}: Props) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-gray-200 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-base font-semibold text-gray-900">Invoices</h2>
        <FilterTabs active={filter} counts={counts} onChange={onFilterChange} />
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <th className="px-6 py-3">Client Name</th>
              <th className="px-6 py-3">Contact</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Due Date</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Last Reminded</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {invoices.map((inv) => (
              <tr key={inv.id} className="transition-colors hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{inv.client_name}</div>
                  {inv.invoice_number && (
                    <div className="text-xs text-gray-400">{inv.invoice_number}</div>
                  )}
                </td>
                <td className="px-6 py-4 text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-gray-400" />
                    {inv.email}
                  </div>
                  {inv.phone && (
                    <div className="mt-1 flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-gray-400" />
                      {inv.phone}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 font-semibold tabular-nums text-gray-900">
                  {formatMoney(Number(inv.amount))}
                </td>
                <td className="px-6 py-4 text-gray-600">{formatDate(inv.due_date)}</td>
                <td className="px-6 py-4">
                  <StatusBadge status={inv.status} />
                </td>
                <td className="px-6 py-4 text-gray-600">
                  {inv.last_reminded_at ? formatDate(inv.last_reminded_at.slice(0, 10)) : '—'}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {inv.status !== 'paid' ? (
                      <>
                        <button
                          onClick={() => onRemind(inv)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50"
                          title="Send reminder"
                        >
                          <Bell className="h-3.5 w-3.5" />
                          Send Reminder
                        </button>
                        <button
                          onClick={() => onMarkPaid(inv.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-50"
                          title="Mark as paid"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Mark as Paid
                        </button>
                      </>
                    ) : (
                      <span className="px-2.5 py-1.5 text-xs text-gray-400">—</span>
                    )}
                    <button
                      onClick={() => onDelete(inv.id)}
                      className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Delete invoice"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="divide-y divide-gray-100 md:hidden">
        {invoices.map((inv) => (
          <div key={inv.id} className="space-y-3 px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium text-gray-900">{inv.client_name}</div>
                {inv.invoice_number && (
                  <div className="text-xs text-gray-400">{inv.invoice_number}</div>
                )}
              </div>
              <StatusBadge status={inv.status} />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold tabular-nums text-gray-900">
                {formatMoney(Number(inv.amount))}
              </span>
              <span className="text-gray-600">Due {formatDate(inv.due_date)}</span>
            </div>
            <div className="space-y-1 text-xs text-gray-500">
              <div className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                <span className="truncate">{inv.email}</span>
              </div>
              {inv.phone && (
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                  {inv.phone}
                </div>
              )}
              {inv.last_reminded_at && (
                <div>Last reminded {formatDate(inv.last_reminded_at.slice(0, 10))}</div>
              )}
            </div>
            <div className="flex items-center gap-2 pt-1">
              {inv.status !== 'paid' && (
                <>
                  <button
                    onClick={() => onRemind(inv)}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    Send Reminder
                  </button>
                  <button
                    onClick={() => onMarkPaid(inv.id)}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Mark as Paid
                  </button>
                </>
              )}
              <button
                onClick={() => onDelete(inv.id)}
                className="ml-auto rounded-lg p-2.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                title="Delete invoice"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {invoices.length === 0 && (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Sparkles className="h-6 w-6" />
          </span>
          <h3 className="text-base font-semibold text-gray-900">Your dashboard is all clean!</h3>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Add your first invoice to start tracking who owes you money.
          </p>
          <button
            onClick={onAddFirst}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add Your First Invoice
          </button>
        </div>
      )}
    </div>
  );
}
