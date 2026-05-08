'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Building2, 
  CreditCard, 
  Activity, 
  TrendingUp,
  Receipt,
  LogOut,
  Loader2
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useState } from 'react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Empresas', href: '/tenants', icon: Building2 },
  { name: 'Suscripciones', href: '/subscriptions', icon: CreditCard },
  { name: 'Facturación', href: '/invoices', icon: Receipt },
  { name: 'Rendimiento', href: '/usage', icon: Activity },
  { name: 'Marketing', href: '/marketing', icon: TrendingUp },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-[var(--border)] bg-white px-6 pb-4">
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center">
        <span className="text-2xl font-bold text-[var(--primary)] uppercase tracking-wider">Glassy</span>
        <span className="ml-2 px-2 py-0.5 text-[10px] bg-blue-50 text-blue-600 rounded-full font-bold border border-blue-100">SUPER ADMIN</span>
      </div>

      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
          <li>
            <ul role="list" className="-mx-2 space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={cn(
                        isActive
                          ? 'bg-blue-50 text-[var(--primary)] font-semibold'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50',
                        'group flex gap-x-3 rounded-md p-2 text-sm leading-6 transition-all duration-200'
                      )}
                    >
                      <item.icon
                        className={cn(
                          isActive ? 'text-[var(--primary)]' : 'text-gray-400 group-hover:text-gray-500',
                          'h-6 w-6 shrink-0'
                        )}
                        aria-hidden="true"
                      />
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
          
          {/* Bottom: User info + Logout */}
          <li className="mt-auto">
            <div className="mb-3 px-2 py-3 rounded-lg bg-gray-50 border border-gray-100">
              <p className="text-xs font-bold text-gray-700">Super Administrador</p>
              <p className="text-xs text-gray-400 mt-0.5">Acceso total al sistema</p>
            </div>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="group -mx-2 flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-gray-600 hover:bg-red-50 hover:text-red-600 w-full transition-colors disabled:opacity-50"
            >
              {loggingOut 
                ? <Loader2 className="h-6 w-6 shrink-0 animate-spin text-red-400" />
                : <LogOut className="h-6 w-6 shrink-0 text-gray-400 group-hover:text-red-400" aria-hidden="true" />
              }
              {loggingOut ? 'Cerrando sesión...' : 'Cerrar Sesión'}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
