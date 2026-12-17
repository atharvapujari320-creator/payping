import { formatMoney } from '@/lib/format';
import { AlertCircle, CalendarClock, CircleCheckBig } from 'lucide-react';
import type { Invoice } from '@/lib/invoices';
import { todayStr } from '@/lib/invoices';

interface Props {
  invoices: Invoice[];
}

export default function SummaryCards({ invoices }: Props) {
  const today = todayStr();

  const overdue = invoices
    .filter((i) => i.status === 'overdue')
    .reduce((sum, i) => sum + Number(i.amount), 0);

  const weekEnd = new Date();
  weekEnd.setDate(weekEnd.getDate() + 7);
  const dueThisWeek = invoices
    .filter((i) => i.status !== 'paid' && i.due_date >= today && i.due_date <= weekEnd.toISOString().slice(0, 10))
    .reduce((sum, i) => sum + Number(i.amount), 0);

  const monthStart = today.slice(0, 8) + '01';
  const collected = invoices
    .filter((i) => i.status === 'paid' && i.created_at.slice(0, 10) >= monthStart)
    .reduce((sum, i) => sum + Number(i.amount), 0);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-2 text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-wide">Total Overdue</span>
        </div>
        <p className="mt-2 text-2xl font-bold tabular-nums text-red-900 sm:text-3xl">{formatMoney(overdue)}</p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-center gap-2 text-amber-700">
          <CalendarClock className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-wide">Due This Week</span>
        </div>
        <p className="mt-2 text-2xl font-bold tabular-nums text-amber-900 sm:text-3xl">{formatMoney(dueThisWeek)}</p>
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex items-center gap-2 text-emerald-700">
          <CircleCheckBig className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-wide">Collected This Month</span>
        </div>
        <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-900 sm:text-3xl">{formatMoney(collected)}</p>
      </div>
    </div>
  );
}
