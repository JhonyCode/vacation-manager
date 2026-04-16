export type Role = 'employee' | 'manager';
export type VacationStatus = 'pending' | 'approved' | 'rejected';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  annual_leave_days: number;
  created_at: string;
  updated_at: string;
}

export interface Vacation {
  id: string;
  user_id: string;
  start_date: string;
  end_date: string;
  days: number;
  reason: string | null;
  status: VacationStatus;
  manager_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface VacationWithProfile extends Vacation {
  profiles: {
    email: string;
    full_name: string | null;
  } | null;
}
