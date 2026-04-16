import { redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import VacationForm from '@/components/VacationForm';
import VacationList from '@/components/VacationList';
import type { Vacation } from '@/types';

export default async function DashboardPage() {
  const supabase = await createServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const [{ data: profile }, { data: vacations }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('vacations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  const allVacations = (vacations || []) as Vacation[];

  const approvedDays = allVacations
    .filter((v) => v.status === 'approved')
    .reduce((sum, v) => sum + v.days, 0);

  const pendingDays = allVacations
    .filter((v) => v.status === 'pending')
    .reduce((sum, v) => sum + v.days, 0);

  const annualDays = profile?.annual_leave_days ?? 22;
  const availableDays = annualDays - approvedDays;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        user={{
          email: user.email!,
          role: profile?.role || 'employee',
          full_name: profile?.full_name ?? null,
        }}
      />

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Mi portal de vacaciones</h1>
          <p className="text-gray-500 text-sm mt-1">
            Gestiona tus solicitudes de vacaciones
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Días anuales" value={annualDays} icon="📅" color="gray" />
          <StatCard label="Días disponibles" value={availableDays} icon="✅" color="green" />
          <StatCard label="Días aprobados" value={approvedDays} icon="🎉" color="blue" />
          <StatCard label="Días pendientes" value={pendingDays} icon="⏳" color="yellow" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-1">
            <VacationForm />
          </div>

          {/* Vacation list */}
          <div className="lg:col-span-2">
            <VacationList vacations={allVacations} />
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: string;
  color: 'gray' | 'green' | 'blue' | 'yellow';
}) {
  const colors = {
    gray:   'bg-white border-gray-200 text-gray-700',
    green:  'bg-green-50 border-green-200 text-green-700',
    blue:   'bg-blue-50 border-blue-200 text-blue-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
  };

  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <p className="text-xl mb-1">{icon}</p>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs font-medium opacity-70 mt-0.5">{label}</p>
    </div>
  );
}
