-- ============================================================
-- SCHEMA: App Control de Vacaciones
-- Ejecutar en el SQL Editor de Supabase
-- ============================================================

-- ------------------------------------------------------------
-- 1. TABLA: profiles (extiende auth.users)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id              UUID        REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email           TEXT        NOT NULL,
  full_name       TEXT,
  role            TEXT        NOT NULL DEFAULT 'employee'
                              CHECK (role IN ('employee', 'manager')),
  annual_leave_days INTEGER   NOT NULL DEFAULT 22,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 2. TABLA: vacations
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vacations (
  id              UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  start_date      DATE        NOT NULL,
  end_date        DATE        NOT NULL,
  days            INTEGER     NOT NULL,
  reason          TEXT,
  status          TEXT        NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending', 'approved', 'rejected')),
  manager_notes   TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_dates CHECK (end_date >= start_date)
);

-- Index para mejorar búsquedas por usuario y estado
CREATE INDEX IF NOT EXISTS idx_vacations_user_id  ON public.vacations (user_id);
CREATE INDEX IF NOT EXISTS idx_vacations_status   ON public.vacations (status);
CREATE INDEX IF NOT EXISTS idx_vacations_dates    ON public.vacations (start_date, end_date);

-- ------------------------------------------------------------
-- 3. ROW LEVEL SECURITY
-- ------------------------------------------------------------
ALTER TABLE public.profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vacations ENABLE ROW LEVEL SECURITY;

-- PROFILES: cada usuario ve su propio perfil
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- PROFILES: los managers ven todos los perfiles
CREATE POLICY "Managers can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'manager'
    )
  );

-- PROFILES: inserción propia (trigger lo hace, pero por si acaso)
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- PROFILES: actualización propia
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- VACATIONS: empleados ven las suyas
CREATE POLICY "Employees can view own vacations"
  ON public.vacations FOR SELECT
  USING (auth.uid() = user_id);

-- VACATIONS: managers ven todas
CREATE POLICY "Managers can view all vacations"
  ON public.vacations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'manager'
    )
  );

-- VACATIONS: empleados crean las suyas
CREATE POLICY "Employees can create own vacations"
  ON public.vacations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- VACATIONS: empleados eliminan las suyas si están pendientes
CREATE POLICY "Employees can delete own pending vacations"
  ON public.vacations FOR DELETE
  USING (auth.uid() = user_id AND status = 'pending');

-- VACATIONS: managers actualizan el estado
CREATE POLICY "Managers can update vacation status"
  ON public.vacations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'manager'
    )
  );

-- ------------------------------------------------------------
-- 4. TRIGGER: crear perfil automáticamente al registrarse
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'employee'),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL)
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------
-- 5. FUNCIÓN AUXILIAR: actualizar updated_at automáticamente
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER set_vacations_updated_at
  BEFORE UPDATE ON public.vacations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------
-- VERIFICACIÓN: muestra las tablas creadas
-- ------------------------------------------------------------
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
