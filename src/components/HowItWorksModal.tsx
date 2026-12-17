import { Bell, FileText, HelpCircle, Plus, X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

const steps = [
  {
    icon: Plus,
    title: 'Add an invoice',
    text: "Enter your client's name, amount, and due date (or import a CSV).",
  },
  {
    icon: FileText,
    title: 'Pick a polite template',
    text: 'Use our ready-made, non-awkward reminder messages in the Templates tab.',
  },
  {
    icon: Bell,
    title: 'Send in 1 tap',
    text: 'Hit "Send Reminder" to open WhatsApp or Email with the message pre-filled — and mark it paid once you receive the money.',
  },
];

export default function HowItWorksModal({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">How it works</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ol className="space-y-4">
          {steps.map((step, i) => (
            <li key={step.title} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <step.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {i + 1}. {step.title}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-gray-600">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <button
          onClick={onClose}
          className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Got it, let's start!
        </button>
      </div>
    </div>
  );
}

export function HowItWorksButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
      title="How it works"
    >
      <HelpCircle className="h-4 w-4" />
      <span className="hidden sm:inline">How it works?</span>
    </button>
  );
}
