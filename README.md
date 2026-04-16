# 🏖️ App Control de Vacaciones

Aplicación full-stack para gestión de solicitudes de vacaciones de empleados.

**Stack:** Next.js 15 (App Router) · Supabase · TailwindCSS · Vercel

---

## 🗺️ Estructura del proyecto

```
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Redirect según auth
│   ├── globals.css             # Tailwind base
│   ├── login/page.tsx          # Página de login
│   ├── register/page.tsx       # Página de registro
│   ├── dashboard/
│   │   ├── page.tsx            # Portal del empleado (Server Component)
│   │   └── actions.ts          # Server Actions: crear/eliminar vacaciones
│   └── manager/
│       ├── page.tsx            # Panel del manager (Server Component)
│       └── actions.ts          # Server Actions: aprobar/rechazar
├── components/
│   ├── Navbar.tsx              # Barra de navegación
│   ├── VacationForm.tsx        # Formulario de nueva solicitud
│   ├── VacationList.tsx        # Lista de solicitudes con filtros
│   ├── VacationCard.tsx        # Tarjeta de solicitud del empleado
│   ├── ManagerVacationCard.tsx # Tarjeta con acciones de aprobación
│   └── StatusBadge.tsx         # Badge de estado (pending/approved/rejected)
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Browser client (@supabase/ssr)
│   │   └── server.ts           # Server client (@supabase/ssr)
│   └── utils.ts                # calculateDays, formatDate, etc.
├── types/index.ts              # TypeScript types
├── middleware.ts               # Protección de rutas + rol
└── supabase/schema.sql         # SQL para ejecutar en Supabase
```

---

## 🚀 Guía de despliegue paso a paso

### PASO 1 — Crear el proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) → **New project**
2. Elige organización, nombre del proyecto, contraseña de BD y región
3. Espera ~2 min a que el proyecto se aprovisione

**Configurar la base de datos:**

4. Ve a **SQL Editor** (menú lateral)
5. Copia y pega todo el contenido de `supabase/schema.sql`
6. Haz clic en **Run**

**Deshabilitar confirmación de email (recomendado para desarrollo):**

7. Ve a **Authentication → Providers → Email**
8. Desactiva **Confirm email** → Save

---

### PASO 2 — Configurar variables de entorno

1. En Supabase, ve a **Project Settings → API**
2. Copia:
   - `Project URL`
   - `anon / public` key

3. Crea el archivo `.env.local` en la raíz del proyecto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
```

> ⚠️ **Nunca** subas `.env.local` a Git. Ya está en `.gitignore`.

---

### PASO 3 — Instalar dependencias y probar en local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

---

### PASO 4 — Subir a GitHub

```bash
git init
git add .
git commit -m "feat: app control vacaciones"

# En GitHub, crea un nuevo repositorio vacío y luego:
git remote add origin https://github.com/tu-usuario/app-control-vacaciones.git
git branch -M main
git push -u origin main
```

---

### PASO 5 — Desplegar en Vercel

1. Ve a [vercel.com](https://vercel.com) → **Add New Project**
2. Importa el repositorio de GitHub
3. En **Environment Variables**, añade:
   - `NEXT_PUBLIC_SUPABASE_URL` → tu Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → tu anon key
4. Haz clic en **Deploy**

✅ En ~1 minuto tendrás la app en producción con HTTPS y CI/CD automático.

---

## 🎯 Funcionalidades

| Funcionalidad | Descripción |
|---|---|
| Registro / Login | Supabase Auth con roles (employee / manager) |
| Solicitar vacaciones | Formulario con fechas + motivo opcional |
| Control de solapamiento | No permite fechas que ya tienes cubiertas |
| Cálculo automático de días | Días naturales incluidos |
| Límite anual de días | 22 días por defecto (configurable por usuario en BD) |
| Dashboard empleado | Stats personal + historial con filtros |
| Panel manager | Aprobar / rechazar con notas |
| Protección de rutas | Middleware con verificación de sesión y rol |

---

## 🔒 Seguridad

- **Row Level Security (RLS)** en todas las tablas
- Empleados solo ven y modifican sus propios datos
- Managers solo pueden aprobar/rechazar (sin acceso a otros datos)
- Server Actions verifican identidad y rol en servidor
- Inputs sanitizados y validados antes de cualquier inserción

---

## 🛠️ Comandos útiles

```bash
npm run dev      # Desarrollo local
npm run build    # Compilar para producción
npm run lint     # Linter
```
