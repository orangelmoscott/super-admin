'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        router.push('/');
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || 'Error al iniciar sesión');
      }
    } catch (_err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f6f9fc] px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-[#635bff] tracking-tight uppercase">Glassy</h1>
          <p className="mt-2 text-sm text-gray-600 font-medium">Panel de Control Global</p>
        </div>
        
        <div className="bg-white p-8 rounded-xl shadow-[0_50px_100px_rgba(50,50,93,0.1),0_15px_35px_rgba(50,50,93,0.15),0_5px_15px_rgba(0,0,0,0.1)] border border-gray-100">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-[#0a2540] mb-2">
                Contraseña Administrativa
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#635bff] focus:border-transparent transition-all outline-none text-sm"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-red-500 text-center bg-red-50 py-2 rounded-md">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg bg-[#635bff] hover:bg-[#5851e0] text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center group"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Acceder al Dashboard'
              )}
            </button>
          </form>
        </div>
        
        <p className="mt-8 text-center text-xs text-gray-400">
          Super Admin Console &copy; 2025 Glassy SaaS Platform
        </p>
      </div>
    </div>
  );
}
