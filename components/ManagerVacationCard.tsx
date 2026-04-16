'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateVacationStatusAction } from '@/app/manager/actions';
import StatusBadge from './StatusBadge';
import { formatDate, formatDateTime } from '@/lib/utils';
import type { VacationWithProfile } from '@/types';

interface ManagerVacationCardProps {
  vacation: VacationWithProfile;
  readonly?: boolean;
}

export default function ManagerVacationCard({
  vacation,
  readonly = false,
}: ManagerVacationCardProps) {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState<'approve' | 'reject' | null>(null);
  const router = useRouter();

  const displayName =
    vacation.profiles?.full_name ||
    vacation.profiles?.email ||
    'Usuario desconocido';

  const initials = displayName.charAt(0).toUpperCase();

  const handleAction = async (status: 'approved' | 'rejected') => {
    setLoading(status === 'approved' ? 'approve' : 'reject');
    try {
      await updateVacationStatusAction(vacation.id, status, notes);
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al procesar la solicitud');
      setLoading(null);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-300 transition">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
          {initials}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Employee info */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <div>
              <p className="font-semibold text-sm text-gray-900">{displayName}</p>
              {vacation.profiles?.full_name && (
                <p className="text-xs text-gray-400">{vacation.profiles.email}</p>
              )}
            </div>
            <StatusBadge status={vacation.status} />
          </div>

          {/* Dates */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-700 my-2">
            <span>📅 {formatDate(vacation.start_date)}</span>
            <span className="text-gray-400">→</span>
            <span>{formatDate(vacation.end_date)}</span>
            <span className="font-semibold text-indigo-600 ml-1">
              {vacation.days} día{vacation.days !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Metadata */}
          <p className="text-xs text-gray-400 mb-2">
            Solicitado el {formatDateTime(vacation.created_at)}
          </p>

          {vacation.reason && (
            <p className="text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 mb-3">
              💬 {vacation.reason}
            </p>
          )}

          {vacation.manager_notes && (
            <p className="text-sm text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2 mb-3">
              📝 Notas: {vacation.manager_notes}
            </p>
          )}

          {/* Action buttons (only for pending + not readonly) */}
          {!readonly && vacation.status === 'pending' && (
            <div className="mt-3 space-y-2 border-t border-gray-100 pt-3">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notas para el empleado (opcional)..."
                rows={2}
                maxLength={500}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none transition"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => handleAction('approved')}
                  disabled={!!loading}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold py-2 rounded-lg transition"
                >
                  {loading === 'approve' ? (
                    <span className="flex items-center justify-center gap-1.5">
                      <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Aprobando...
                    </span>
                  ) : (
                    '✅ Aprobar'
                  )}
                </button>

                <button
                  onClick={() => handleAction('rejected')}
                  disabled={!!loading}
                  className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold py-2 rounded-lg transition"
                >
                  {loading === 'reject' ? (
                    <span className="flex items-center justify-center gap-1.5">
                      <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Rechazando...
                    </span>
                  ) : (
                    '❌ Rechazar'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
