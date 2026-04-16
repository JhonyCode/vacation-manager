import type { VacationStatus } from '@/types';

const config: Record<VacationStatus, { bg: string; text: string; label: string }> = {
  pending:  { bg: 'bg-yellow-100', text: 'text-yellow-700', label: '⏳ Pendiente' },
  approved: { bg: 'bg-green-100',  text: 'text-green-700',  label: '✅ Aprobada'  },
  rejected: { bg: 'bg-red-100',    text: 'text-red-700',    label: '❌ Rechazada' },
};

export default function StatusBadge({ status }: { status: VacationStatus }) {
  const { bg, text, label } = config[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${bg} ${text}`}
    >
      {label}
    </span>
  );
}
