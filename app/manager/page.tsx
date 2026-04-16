import { redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import ManagerVacationCard from '@/components/ManagerVacationCard';
import type { VacationWithProfile } from '@/types';

export default async function ManagerPage() {
  const supabase = await createServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'manager') redirect('/dashboard');

  const { data: vacations } = await supabase
    .from('vacations')
    .select('*, profiles(email, full_name)')
    .order('created_at', { ascending: false });

  const allVacations = (vacations || []) as VacationWithProfile[];

  const pending  = allVacations.filter((v) => v.status === 'pending');
  const approved = allVacations.filter((v) => v.status === 'approved');
  const rejected = allVacations.filter((v) => v.status === 'rejected');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        user={{
          email: user.email!,
          role: 'manager',
          full_name: profile.full_name ?? null,
        }}
      />

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Panel de Manager</h1>
          <p className="text-gray-500 text-sm mt-1">
            Gestiona las solicitudes de vacaciones del equipo
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <p className="text-xl mb-1">⏳</p>
            <p className="text-2xl font-bold text-yellow-700">{pending.length}</p>
            <p className="text-xs font-medium text-yellow-600 mt-0.5">Pendientes</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-xl mb-1">✅</p>
            <p className="text-2xl font-bold text-green-700">{approved.length}</p>
            <p className="text-xs font-medium text-green-600 mt-0.5">Aprobadas</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-xl mb-1">❌</p>
            <p className="text-2xl font-bold text-red-700">{rejected.length}</p>
            <p className="text-xs font-medium text-red-600 mt-0.5">Rechazadas</p>
          </div>
        </div>

        {/* Pending requests */}
        <section className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Solicitudes pendientes</h2>
            {pending.length > 0 && (
              <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                {pending.length}
              </span>
            )}
          </div>

          {pending.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
              <p className="text-4xl mb-3">🎉</p>
              <p className="text-gray-500 font-medium">No hay solicitudes pendientes</p>
              <p className="text-gray-400 text-sm mt-1">Todo está al día</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pending.map((v) => (
                <ManagerVacationCard key={v.id} vacation={v} />
              ))}
            </div>
          )}
        </section>

        {/* History */}
        {(approved.length > 0 || rejected.length > 0) && (
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Historial</h2>
            <div className="space-y-3">
              {[...approved, ...rejected]
                .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
                .map((v) => (
                  <ManagerVacationCard key={v.id} vacation={v} readonly />
                ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
