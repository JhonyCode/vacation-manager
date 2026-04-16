'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteVacationAction } from '@/app/dashboard/actions';
import StatusBadge from './StatusBadge';
import { formatDateShort, formatDateTime } from '@/lib/utils';
import type { Vacation } from '@/types';

interface VacationCardProps {
  vacation: Vacation;
}

export default function VacationCard({ vacation }: VacationCardProps) {
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm('¿Cancelar esta solicitud? Esta acción no se puede deshacer.')) return;
    setDeleting(true);
    try {
      await deleteVacationAction(vacation.id);
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al cancelar');
      setDeleting(false);
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl p-4 hover:border-indigo-200 transition bg-white">
      <div className="flex items-start justify-between gap-3">
        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm text-gray-900">
              {formatDateShort(vacation.start_date)}
            </span>
            <span className="text-gray-400">→</span>
            <span className="font-semibold text-sm text-gray-900">
              {formatDateShort(vacation.end_date)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mb-2">
            <span>
              📅 {vacation.days} día{vacation.days !== 1 ? 's' : ''}
            </span>
            <span>🕒 {formatDateTime(vacation.created_at)}</span>
          </div>

          {vacation.reason && (
            <p className="text-xs text-gray-500 bg-gray-50 rounded px-2 py-1 mb-2 truncate">
              💬 {vacation.reason}
            </p>
          )}

          {vacation.manager_notes && (
            <p className="text-xs text-indigo-700 bg-indigo-50 rounded px-2 py-1 border border-indigo-100">
              📝 {vacation.manager_notes}
            </p>
          )}
        </div>

        {/* Status + delete */}
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <StatusBadge status={vacation.status} />

          {vacation.status === 'pending' && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-xs text-red-400 hover:text-red-600 disabled:opacity-50 transition px-1"
              title="Cancelar solicitud"
            >
              {deleting ? '...' : 'Cancelar'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
