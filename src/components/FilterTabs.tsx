import type { InvoiceStatus } from '@/lib/invoices';

export type FilterKey = InvoiceStatus | 'all';

interface Props {
  active: FilterKey;
  counts: Record<FilterKey, number>;
  onChange: (key: FilterKey) => void;
}

const tabs: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'pending', label: 'Pending' },
  { key: 'paid', label: 'Paid' },
];

export default function FilterTabs({ active, counts, onChange }: Props) {
  return (
    <nav className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            active === t.key
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          {t.label}
          <span className={`ml-1.5 text-xs ${active === t.key ? 'text-blue-600' : 'text-gray-400'}`}>
            {counts[t.key]}
          </span>
        </button>
      ))}
    </nav>
  );
}
