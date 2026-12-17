import { useCallback, useEffect, useMemo, useState } from 'react';
import { BellRing, FileText, FileUp, LayoutDashboard, Plus } from 'lucide-react';
import type { Invoice, NewInvoice } from '@/lib/invoices';
import {
  addInvoice,
  deleteInvoice,
  getInvoices,
  markInvoicePaid,
  setReminderSent,
} from '@/lib/invoices';
import { getTemplates } from '@/lib/templates';
import SummaryCards from '@/components/SummaryCards';
import InvoiceTable from '@/components/InvoiceTable';
import AddInvoiceModal from '@/components/AddInvoiceModal';
import ImportCsvModal from '@/components/ImportCsvModal';
import ReminderModal from '@/components/ReminderModal';
import TemplatesPanel from '@/components/TemplatesPanel';
import HowItWorksModal, { HowItWorksButton } from '@/components/HowItWorksModal';
import type { FilterKey } from '@/components/FilterTabs';

type NavTab = 'dashboard' | 'templates';

export default function App() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [templates, setTemplates] = useState(getTemplates);
  const [loading, setLoading] = useState(true);
  const [navTab, setNavTab] = useState<NavTab>('dashboard');
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [reminderInvoice, setReminderInvoice] = useState<Invoice | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 3500);
  }, []);

  const refresh = useCallback(() => {
    setInvoices(getInvoices());
    setTemplates(getTemplates());
  }, []);

  useEffect(() => {
    refresh();
    setLoading(false);
  }, [refresh]);

  const handleSave = (input: NewInvoice) => {
    addInvoice(input);
    refresh();
    showToast(`Invoice for ${input.client_name} added.`);
  };

  const handleImport = (rows: NewInvoice[]) => {
    rows.forEach((row) => addInvoice(row));
    refresh();
    showToast(`${rows.length} invoice${rows.length === 1 ? '' : 's'} imported.`);
  };

  const handleMarkPaid = (id: string) => {
    markInvoicePaid(id);
    refresh();
    showToast('Invoice marked as paid.');
  };

  const handleDelete = (id: string) => {
    deleteInvoice(id);
    refresh();
    showToast('Invoice deleted.');
  };

  const handleReminderSent = (id: string) => {
    setReminderSent(id, new Date().toISOString());
    refresh();
  };

  const counts = useMemo(
    () => ({
      all: invoices.length,
      overdue: invoices.filter((i) => i.status === 'overdue').length,
      pending: invoices.filter((i) => i.status === 'pending').length,
      paid: invoices.filter((i) => i.status === 'paid').length,
    }),
    [invoices]
  );

  const visible = useMemo(
    () => (filter === 'all' ? invoices : invoices.filter((i) => i.status === filter)),
    [invoices, filter]
  );

  const navItems: { key: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'templates', label: 'Templates', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-6">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <BellRing className="h-4 w-4" />
              </span>
              <span className="text-lg font-bold tracking-tight">PayPing</span>
            </div>
            <nav className="flex items-center gap-1">
              {navItems.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setNavTab(key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors sm:px-3 ${
                    navTab === key
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sm:hidden">{label === 'Dashboard' ? 'Home' : 'Templates'}</span>
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <HowItWorksButton onClick={() => setHelpOpen(true)} />
            <button
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              title="Import invoices from CSV"
            >
              <FileUp className="h-4 w-4" />
              <span className="hidden md:inline">Import CSV</span>
              <span className="md:hidden">CSV</span>
            </button>
            <button
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 sm:px-4"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Invoice</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-xl bg-gray-200" />
            ))}
          </div>
        ) : navTab === 'dashboard' ? (
          <>
            <SummaryCards invoices={invoices} />
            <InvoiceTable
              invoices={visible}
              filter={filter}
              counts={counts}
              onFilterChange={setFilter}
              onRemind={setReminderInvoice}
              onMarkPaid={handleMarkPaid}
              onDelete={handleDelete}
              onAddFirst={() => setAddOpen(true)}
            />
          </>
        ) : (
          <div className="mx-auto max-w-3xl">
            <h1 className="mb-1 text-xl font-semibold text-gray-900">Reminder Templates</h1>
            <p className="mb-5 text-sm text-gray-500">
              Three polite, ready-to-send messages. Edit them once and reuse them for every client.
            </p>
            <TemplatesPanel templates={templates} onRefresh={refresh} />
          </div>
        )}
      </main>

      <AddInvoiceModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={handleSave}
      />

      <ImportCsvModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
      />

      <ReminderModal
        open={reminderInvoice !== null}
        invoice={reminderInvoice}
        templates={templates}
        onClose={() => setReminderInvoice(null)}
        onSent={handleReminderSent}
      />

      <HowItWorksModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
