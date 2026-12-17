import { useRef, useState } from 'react';
import { FileUp, Trash2, X } from 'lucide-react';
import type { NewInvoice } from '@/lib/invoices';

interface Props {
  open: boolean;
  onClose: () => void;
  onImport: (rows: NewInvoice[]) => void;
}

interface ParsedRow extends NewInvoice {
  rowError: string | null;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function normalizeDate(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(
      parsed.getDate()
    ).padStart(2, '0')}`;
  }
  return trimmed;
}

export function parseInvoiceCsv(text: string): ParsedRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];

  const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idx = {
    client: header.findIndex((h) => h.includes('client')),
    email: header.findIndex((h) => h.includes('email')),
    phone: header.findIndex((h) => h.includes('phone')),
    amount: header.findIndex((h) => h.includes('amount')),
    due: header.findIndex((h) => h.includes('due')),
  };

  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const get = (i: number) => (i >= 0 ? cols[i] ?? '' : '');

    const clientName = get(idx.client);
    const email = get(idx.email);
    const phone = get(idx.phone);
    const amountRaw = get(idx.amount).replace(/[^\d.-]/g, '');
    const dueDate = normalizeDate(get(idx.due));

    let rowError: string | null = null;
    if (!clientName) rowError = 'Missing client name.';
    else if (!email || !email.includes('@')) rowError = 'Missing or invalid email.';
    else if (!amountRaw || Number(amountRaw) <= 0 || Number.isNaN(Number(amountRaw)))
      rowError = 'Missing or invalid amount.';
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) rowError = 'Missing or invalid due date.';

    return {
      client_name: clientName,
      email,
      phone,
      invoice_number: '',
      amount: amountRaw ? Number(amountRaw) : 0,
      due_date: dueDate,
      rowError,
    };
  });
}

export default function ImportCsvModal({ open, onClose, onImport }: Props) {
  const [rows, setRows] = useState<ParsedRow[] | null>(null);
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFile = (file: File) => {
    setParseError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const parsed = parseInvoiceCsv(text);
      if (parsed.length === 0) {
        setParseError(
          'No rows found. Make sure the first line is a header with columns: Client Name, Email, Phone, Amount, Due Date.'
        );
        setRows(null);
        return;
      }
      setRows(parsed);
    };
    reader.onerror = () => setParseError('Could not read that file. Please try again.');
    reader.readAsText(file);
  };

  const removeRow = (index: number) => {
    setRows((prev) => (prev ? prev.filter((_, i) => i !== index) : null));
  };

  const handleImport = () => {
    if (!rows) return;
    const valid = rows
      .filter((r) => !r.rowError)
      .map(({ rowError: _rowError, ...inv }) => inv);
    onImport(valid);
    setRows(null);
    setFileName('');
    onClose();
  };

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100';

  const validCount = rows?.filter((r) => !r.rowError).length ?? 0;
  const errorCount = rows?.filter((r) => r.rowError).length ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Import CSV</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {!rows ? (
            <>
              <p className="text-sm text-gray-600">
                Upload a CSV file with these columns (the header row must be first):
              </p>
              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      {['Client Name', 'Email', 'Phone', 'Amount', 'Due Date'].map((h) => (
                        <th key={h} className="whitespace-nowrap px-3 py-2 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-gray-600">
                    <tr>
                      <td className="px-3 py-2">Acme Studio</td>
                      <td className="px-3 py-2">billing@acme.com</td>
                      <td className="px-3 py-2">+1 555 000 1234</td>
                      <td className="px-3 py-2">1500</td>
                      <td className="px-3 py-2">2027-01-15</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {parseError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{parseError}</p>
              )}
              <button
                onClick={() => fileRef.current?.click()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-4 py-8 text-sm font-medium text-gray-600 transition-colors hover:border-blue-400 hover:text-blue-600"
              >
                <FileUp className="h-5 w-5" />
                Choose CSV file
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setFileName(file.name);
                    handleFile(file);
                  }
                  e.target.value = '';
                }}
              />
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600">
                Previewing <span className="font-semibold">{fileName}</span> —{' '}
                {validCount} row{validCount === 1 ? '' : 's'} ready to import
                {errorCount > 0 && `, ${errorCount} with problems (marked below)`}.
              </p>
              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      {['Client', 'Email', 'Phone', 'Amount', 'Due Date', ''].map((h) => (
                        <th key={h} className="whitespace-nowrap px-3 py-2 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {rows.map((row, i) => (
                      <tr key={i} className={row.rowError ? 'bg-red-50' : ''}>
                        <td className="px-3 py-2 font-medium text-gray-900">{row.client_name || '—'}</td>
                        <td className="px-3 py-2 text-gray-600">{row.email || '—'}</td>
                        <td className="px-3 py-2 text-gray-600">{row.phone || '—'}</td>
                        <td className="px-3 py-2 tabular-nums text-gray-900">
                          {row.amount ? row.amount.toLocaleString() : '—'}
                        </td>
                        <td className="px-3 py-2 text-gray-600">{row.due_date || '—'}</td>
                        <td className="px-3 py-2 text-right">
                          <button
                            onClick={() => removeRow(i)}
                            className="rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                            title="Remove this row"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rows.some((r) => r.rowError) && (
                <ul className="space-y-1 text-xs text-red-700">
                  {rows
                    .map((r, i) => ({ r, i }))
                    .filter(({ r }) => r.rowError)
                    .map(({ r, i }) => (
                      <li key={i}>
                        Row {i + 1} ({r.client_name || 'unnamed'}): {r.rowError}
                      </li>
                    ))}
                </ul>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          {rows && (
            <button
              onClick={() => setRows(null)}
              className={`${inputClass} w-auto cursor-pointer px-4 py-2 font-medium text-gray-700 hover:bg-gray-50`}
            >
              Choose another file
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={!rows || validCount === 0}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Import {validCount > 0 ? `${validCount} row${validCount === 1 ? '' : 's'}` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
