'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createVacationAction } from '@/app/dashboard/actions';
import { calculateDays, getTodayString } from '@/lib/utils';

export default function VacationForm() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const today = getTodayString();
  const previewDays = startDate && endDate ? calculateDays(startDate, endDate) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append('start_date', startDate);
      formData.append('end_date', endDate);
      if (reason.trim()) formData.append('reason', reason.trim());

      await createVacationAction(formData);

      setStartDate('');
      setEndDate('');
      setReason('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear la solicitud');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-20">
      <h2 className="text-base font-semibold text-gray-900 mb-4">Nueva solicitud</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Start date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Fecha de inicio
          </label>
          <input
            type="date"
            min={today}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (endDate && e.target.value > endDate) setEndDate('');
            }}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition"
          />
        </div>

        {/* End date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Fecha de fin
          </label>
          <input
            type="date"
            min={startDate || today}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
            disabled={!startDate}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition disabled:bg-gray-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Days preview */}
        {previewDays > 0 && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-indigo-700">{previewDays}</p>
            <p className="text-xs text-indigo-500 font-medium">
              día{previewDays !== 1 ? 's' : ''} naturales
            </p>
          </div>
        )}

        {/* Reason */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Motivo{' '}
            <span className="text-gray-400 font-normal">(opcional)</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            maxLength={300}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm resize-none transition"
            placeholder="Vacaciones anuales, viaje familiar..."
          />
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2.5 rounded-lg text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2.5 rounded-lg text-sm">
            ✅ Solicitud enviada correctamente
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !startDate || !endDate}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition text-sm"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Enviando...
            </span>
          ) : (
            'Solicitar vacaciones'
          )}
        </button>
      </form>
    </div>
  );
}
