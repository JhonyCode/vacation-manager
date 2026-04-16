'use server';

import { revalidatePath } from 'next/cache';
import { createServerClient } from '@/lib/supabase/server';
import type { VacationStatus } from '@/types';

export async function updateVacationStatusAction(
  vacationId: string,
  status: VacationStatus,
  managerNotes: string
) {
  if (!vacationId) throw new Error('ID inválido');
  if (!['approved', 'rejected'].includes(status)) throw new Error('Estado inválido');

  const supabase = await createServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) throw new Error('No autorizado');

  // Verify manager role server-side
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'manager') {
    throw new Error('No tienes permisos para realizar esta acción');
  }

  const { error } = await supabase
    .from('vacations')
    .update({
      status,
      manager_notes: managerNotes?.trim() || null,
    })
    .eq('id', vacationId);

  if (error) throw new Error(error.message);

  revalidatePath('/manager');
}
