import { useEffect, useMemo, useState } from 'react';
import { Mail, MessageCircle, X } from 'lucide-react';
import type { Invoice } from '@/lib/invoices';
import { renderTemplate, type ReminderTemplate } from '@/lib/templates';

interface Props {
  open: boolean;
  invoice: Invoice | null;
  templates: ReminderTemplate[];
  onClose: () => void;
  onSent: (invoiceId: string) => void;
}

export default function ReminderModal({ open, invoice, templates, onClose, onSent }: Props) {
  const [selectedKey, setSelectedKey] = useState(templates[0]?.key ?? '');
  const [message, setMessage] = useState('');

  const selected = templates.find((t) => t.key === selectedKey) ?? templates[0];

  useEffect(() => {
    if (open && invoice && selected) {
      setSelectedKey(selected.key);
      setMessage(renderTemplate(selected.body, invoice));
    }
    // Re-fill message when a different invoice is opened
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, invoice?.id]);

  const rendered = useMemo(
    () => (invoice ? renderTemplate(message, invoice) : ''),
    [message, invoice]
  );

  if (!open || !invoice) return null;

  const handleSend = (channel: 'whatsapp' | 'email') => {
    if (channel === 'whatsapp') {
      if (invoice.phone) {
        const digits = invoice.phone.replace(/[^\d]/g, '');
        window.open(
          `https://wa.me/${digits}?text=${encodeURIComponent(rendered)}`,
          '_blank',
          'noopener,noreferrer'
        );
      }
    } else {
      const subject = renderTemplate(selected?.subject ?? '', invoice);
      window.location.href = `mailto:${invoice.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(rendered)}`;
    }
    onSent(invoice.id);
    onClose();
  };

  const btnBase =
    'inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Send Reminder</h2>
            <p className="text-xs text-gray-500">
              To {invoice.client_name} · {invoice.email}
              {invoice.phone ? ` · ${invoice.phone}` : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">Template</label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {templates.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setSelectedKey(t.key)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    selectedKey === t.key
                      ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={10}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-xs leading-relaxed text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <p className="mt-1 text-xs text-gray-400">
              Placeholders like {'{client_name}'} are filled automatically; you can edit freely.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Preview</label>
            <div className="max-h-40 overflow-y-auto whitespace-pre-line rounded-lg bg-gray-50 px-3 py-2.5 text-xs leading-relaxed text-gray-700">
              {rendered}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-gray-200 px-6 py-4 sm:flex-row">
          <button
            onClick={() => handleSend('whatsapp')}
            disabled={!invoice.phone}
            title={invoice.phone ? undefined : 'No phone number on this invoice'}
            className={`${btnBase} bg-emerald-600 text-white hover:bg-emerald-700`}
          >
            <MessageCircle className="h-4 w-4" />
            Send via WhatsApp
          </button>
          <button
            onClick={() => handleSend('email')}
            className={`${btnBase} bg-blue-600 text-white hover:bg-blue-700`}
          >
            <Mail className="h-4 w-4" />
            Send via Email
          </button>
        </div>
      </div>
    </div>
  );
}
