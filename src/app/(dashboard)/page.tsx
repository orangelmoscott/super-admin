'use client';

import { useEffect, useState, useCallback } from 'react';
import { 
  TrendingUp, Building2, CreditCard, Activity,
  ArrowUpRight, ArrowDownRight, RefreshCw, XCircle
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer
} from 'recharts';

const PLAN_COLORS: Record<string, string> = {
  business: '#635bff',
  pro: '#3b82f6',
  autonomo: '#94a3b8',
};

interface DashboardStats {
  summary: {
    mrr: number;
    totalTenants: number;
    activeTenants: number;
    totalAssignments: number;
    totalUsers: number;
    churnRate: string | number;
  };
  activityData: { _id: string; count: number }[];
  infrastructure: Record<string, string>;
  planDistribution: { _id: string; count: number }[];
}

function InfraStatus({ status }: { status: string }) {
  const map: Record<string, { dot: string; label: string; ring: string; text: string }> = {
    online:   { dot: 'bg-green-500',  ring: 'ring-green-100',  label: 'ONLINE',   text: 'text-green-700 bg-green-50' },
    degraded: { dot: 'bg-yellow-500', ring: 'ring-yellow-100', label: 'DEGRADED', text: 'text-yellow-700 bg-yellow-50' },
    offline:  { dot: 'bg-red-500',    ring: 'ring-red-100',    label: 'OFFLINE',  text: 'text-red-700 bg-red-50' },
  };
  const s = map[status] || map.online;
  return (
    <div className="flex items-center gap-2">
      <div className={`h-2.5 w-2.5 rounded-full ${s.dot} ring-4 ${s.ring}`} />
      <span className={`text-xs font-bold px-2 py-0.5 rounded ${s.text}`}>{s.label}</span>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchStats = useCallback(async (isRefresh = false) => {
    if (isRefresh) setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setStats(data);
      setLastUpdated(new Date());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error desconocido';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="h-8 w-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400 text-sm">Cargando métricas del sistema...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center stripe-card p-8">
        <XCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="font-semibold text-gray-800">Error al cargar el dashboard</p>
        <p className="text-xs text-gray-500 mt-1 mb-4 font-mono">{error}</p>
        <button onClick={() => fetchStats(true)} className="text-sm font-semibold text-[var(--primary)] hover:underline">Reintentar</button>
      </div>
    </div>
  );
  
  if (!stats) return null;

  const kpis = [
    { name: 'MRR (Mensual)', value: `${stats.summary.mrr.toLocaleString('es-ES', { minimumFractionDigits: 2 })}€`, change: 'ingresos recurrentes', trend: 'up', icon: CreditCard, color: 'text-[var(--primary)]', bg: 'bg-blue-50' },
    { name: 'Empresas Activas', value: stats.summary.activeTenants, change: `de ${stats.summary.totalTenants} totales`, trend: 'up', icon: Building2, color: 'text-green-600', bg: 'bg-green-50' },
    { name: 'Operaciones Totales', value: stats.summary.totalAssignments, change: 'servicios registrados', trend: 'up', icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50' },
    { name: 'Churn Rate', value: `${stats.summary.churnRate}%`, change: 'empresas canceladas', trend: Number(stats.summary.churnRate) > 10 ? 'up' : 'down', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  const infra = stats.infrastructure || {};

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Panel de Control</h1>
          <p className="text-[var(--muted)] text-sm mt-1">Vista general del rendimiento de Glassy SaaS.</p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-gray-400 hidden sm:block">
              Actualizado: {lastUpdated.toLocaleTimeString('es-ES')}
            </span>
          )}
          <button onClick={() => fetchStats(true)} className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {kpis.map((kpi) => (
          <div key={kpi.name} className="stripe-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 ${kpi.bg} rounded-lg`}>
                <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
              </div>
              <span className="text-xs text-gray-400 flex items-center">
                {kpi.trend === 'up'
                  ? <ArrowUpRight className="h-3 w-3 mr-0.5 text-green-500" />
                  : <ArrowDownRight className="h-3 w-3 mr-0.5 text-red-500" />}
                {kpi.change}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-500">{kpi.name}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Activity Chart */}
        <div className="lg:col-span-2 stripe-card p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-6">Actividad de Servicios — Últimos 7 días</h3>
          {stats.activityData.length === 0 ? (
            <div className="h-[260px] flex items-center justify-center text-gray-300">
              <div className="text-center">
                <Activity className="w-10 h-10 mx-auto mb-2" />
                <p className="text-sm">Sin actividad reciente</p>
              </div>
            </div>
          ) : (
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.activityData}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#635bff" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#635bff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} width={30} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e6ebf1', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="count" name="Servicios" stroke="#635bff" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Infra + Plans */}
        <div className="space-y-6">
          <div className="stripe-card p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              Estado de Infraestructura
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Base de Datos (Mongo)', key: 'mongo' },
                { label: 'Stripe API', key: 'stripe' },
                { label: 'Mapbox Geocoding', key: 'mapbox' },
              ].map(({ label, key }) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{label}</span>
                  <InfraStatus status={infra[key] || 'online'} />
                </div>
              ))}
            </div>
            <div className="mt-5 pt-5 border-t border-gray-100 space-y-2.5">
              {[
                { label: 'Versión App', value: 'v1.2.4-stable' },
                { label: 'Total Usuarios', value: stats.summary.totalUsers },
                { label: 'Total Empresas', value: stats.summary.totalTenants },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-xs">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-mono text-gray-700 font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Plan distribution */}
          {stats.planDistribution?.length > 0 && (
            <div className="stripe-card p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Distribución de Planes</h3>
              <div className="space-y-3">
                {stats.planDistribution.map((plan) => {
                  const pct = stats.summary.totalTenants > 0
                    ? Math.round((plan.count / stats.summary.totalTenants) * 100)
                    : 0;
                  const color = PLAN_COLORS[plan._id] || '#94a3b8';
                  return (
                    <div key={plan._id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold text-gray-700 capitalize">{plan._id || 'sin plan'}</span>
                        <span className="text-gray-400">{plan.count} ({pct}%)</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
