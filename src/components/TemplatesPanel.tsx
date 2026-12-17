import { useState } from 'react';
import { Check, Loader2, Pencil, X } from 'lucide-react';
import type { ReminderTemplate } from '@/lib/templates';
import { saveTemplate } from '@/lib/templates';

interface Props {
  templates: ReminderTemplate[];
  onRefresh: () => void;
}

export default function TemplatesPanel({ templates, onRefresh }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [saving, setSaving] = useState(false);

  const startEdit = (t: ReminderTemplate) => {
    setEditingId(t.id);
    setDraftSubject(t.subject);
    setDraftBody(t.body);
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = async (t: ReminderTemplate) => {
    setSaving(true);
    try {
      saveTemplate(t.id, { subject: draftSubject, body: draftBody });
      onRefresh();
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100';

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        These are the messages PayPing fills in when you send a reminder. Placeholders like{' '}
        <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-700">
          {'{client_name}'}
        </code>
        ,{' '}
        <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-700">
          {'{amount}'}
        </code>
        ,{' '}
        <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-700">
          {'{invoice_number}'}
        </code>{' '}
        and{' '}
        <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-700">
          {'{due_date}'}
        </code>{' '}
        are replaced with each client's real details.
      </p>

      {templates.map((t) =>
        editingId === t.id ? (
          <div key={t.id} className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">{t.name}</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={cancelEdit}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </button>
                <button
                  onClick={() => saveEdit(t)}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  Save
                </button>
              </div>
            </div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Subject</label>
            <input
              value={draftSubject}
              onChange={(e) => setDraftSubject(e.target.value)}
              className={`${inputClass} mb-3`}
            />
            <label className="mb-1 block text-xs font-medium text-gray-700">Message</label>
            <textarea
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              rows={8}
              className={`${inputClass} font-mono text-xs leading-relaxed`}
            />
          </div>
        ) : (
          <div key={t.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">{t.name}</h3>
              <button
                onClick={() => startEdit(t)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
            </div>
            <p className="mb-2 text-sm font-medium text-gray-700">Subject: {t.subject}</p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">{t.body}</p>
          </div>
        )
      )}
    </div>
  );
}
