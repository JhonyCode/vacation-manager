'use server';

import { revalidatePath } from 'next/cache';
import { createServerClient } from '@/lib/supabase/server';
import { calculateDays } from '@/lib/utils';

export async function createVacationAction(formData: FormData) {
  const supabase = await createServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) throw new Error('No autorizado');

  const startDate = formData.get('start_date') as string;
  const endDate = formData.get('end_date') as string;
  const reason = (formData.get('reason') as string)?.trim() || null;

  if (!startDate || !endDate) throw new Error('Las fechas son obligatorias');

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (start > end) throw new Error('La fecha de inicio debe ser anterior o igual a la de fin');

  // Check for overlapping approved/pending requests
  const { data: overlapping, error: overlapError } = await supabase
    .from('vacations')
    .select('id, start_date, end_date')
    .eq('user_id', user.id)
    .neq('status', 'rejected')
    .lte('start_date', endDate)
    .gte('end_date', startDate);

  if (overlapError) throw new Error(overlapError.message);

  if (overlapping && overlapping.length > 0) {
    throw new Error('Ya tienes una solicitud que incluye ese período de fechas');
  }

  const days = calculateDays(startDate, endDate);

  const { error: insertError } = await supabase.from('vacations').insert({
    user_id: user.id,
    start_date: startDate,
    end_date: endDate,
    days,
    reason,
  });

  if (insertError) throw new Error(insertError.message);

  revalidatePath('/dashboard');
}

export async function deleteVacationAction(vacationId: string) {
  if (!vacationId) throw new Error('ID inválido');

  const supabase = await createServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) throw new Error('No autorizado');

  const { error } = await supabase
    .from('vacations')
    .delete()
    .eq('id', vacationId)
    .eq('user_id', user.id)   // Only own vacations
    .eq('status', 'pending'); // Only pending ones

  if (error) throw new Error(error.message);

  revalidatePath('/dashboard');
}
