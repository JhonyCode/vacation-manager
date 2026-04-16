'use client';

import { useState } from 'react';
import VacationCard from './VacationCard';
import type { Vacation, VacationStatus } from '@/types';

type FilterValue = VacationStatus | 'all';

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all',      label: 'Todas'      },
  { value: 'pending',  label: 'Pendientes' },
  { value: 'approved', label: 'Aprobadas'  },
  { value: 'rejected', label: 'Rechazadas' },
];

interface VacationListProps {
  vacations: Vacation[];
}

export default function VacationList({ vacations }: VacationListProps) {
  const [filter, setFilter] = useState<FilterValue>('all');

  const counts = {
    all:      vacations.length,
    pending:  vacations.filter((v) => v.status === 'pending').length,
    approved: vacations.filter((v) => v.status === 'approved').length,
    rejected: vacations.filter((v) => v.status === 'rejected').length,
  };

  const filtered =
    filter === 'all' ? vacations : vacations.filter((v) => v.status === filter);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-base font-semibold text-gray-900 mb-4">Mis solicitudes</h2>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2 mb-5">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
              filter === value
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {label}{' '}
            <span className={filter === value ? 'opacity-75' : 'opacity-60'}>
              ({counts[value]})
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-gray-500 font-medium">No hay solicitudes</p>
          <p className="text-gray-400 text-sm mt-1">
            {filter === 'all'
              ? 'Crea tu primera solicitud desde el formulario'
              : `No hay solicitudes con estado "${filter}"`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((vacation) => (
            <VacationCard key={vacation.id} vacation={vacation} />
          ))}
        </div>
      )}
    </div>
  );
}
