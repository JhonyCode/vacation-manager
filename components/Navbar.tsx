'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

interface NavbarProps {
  user: {
    email: string;
    role: string;
    full_name: string | null;
  };
}

export default function Navbar({ user }: NavbarProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const displayName = user.full_name || user.email.split('@')[0];
  const isManager = user.role === 'manager';

  const handleSignOut = async () => {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Left: Logo + nav links */}
        <div className="flex items-center gap-6">
          <Link
            href={isManager ? '/manager' : '/dashboard'}
            className="flex items-center gap-2 font-bold text-gray-900"
          >
            <span className="text-xl">🏖️</span>
            <span className="hidden sm:block text-sm">Control Vacaciones</span>
          </Link>

          {isManager && (
            <div className="flex items-center gap-1">
              <Link
                href="/dashboard"
                className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition"
              >
                Mi portal
              </Link>
              <Link
                href="/manager"
                className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition"
              >
                Panel manager
              </Link>
            </div>
          )}
        </div>

        {/* Right: user info + sign out */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-gray-800 leading-tight">{displayName}</p>
            <p className="text-xs text-gray-400">
              {isManager ? '👔 Manager' : '👤 Empleado'}
            </p>
          </div>

          <button
            onClick={handleSignOut}
            disabled={loading}
            className="text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-700 px-3 py-1.5 rounded-lg transition font-medium"
          >
            {loading ? '...' : 'Salir'}
          </button>
        </div>
      </div>
    </nav>
  );
}
