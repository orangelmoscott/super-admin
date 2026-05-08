'use client';

import { useEffect, useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Users,
  ChevronDown
} from 'lucide-react';
import { Tenant } from '@/types';

function StatusBadge({ status }: { status: string }) {
  if (status === 'active') return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
      <CheckCircle2 className="w-3 h-3 mr-1" /> Activa
    </span>
  );
  if (status === 'past_due') return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
      <AlertCircle className="w-3 h-3 mr-1" /> Pendiente Pago
    </span>
  );
  if (status === 'canceled') return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
      <XCircle className="w-3 h-3 mr-1" /> Cancelada
    </span>
  );
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
      Prueba
    </span>
  );
}

function ChurnBadge({ risk }: { risk: string }) {
  if (risk === 'low') return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
      💚 Bajo
    </span>
  );
  if (risk === 'medium') return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200">
      ⚠️ Medio
    </span>
  );
  if (risk === 'high') return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
      🚨 Alto
    </span>
  );
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-50 text-gray-700 border border-gray-200">
      —
    </span>
  );
}

const PLAN_COLORS: Record<string, string> = {
  business: 'bg-purple-100 text-purple-800',
  pro: 'bg-blue-100 text-blue-800',
  autonomo: 'bg-gray-100 text-gray-700',
};

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [churnFilter, setChurnFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const fetchTenants = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else if (!loading) setLoading(true);
    try {
      const res = await fetch('/api/tenants');
      const data = await res.json();
      setTenants(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { 
    fetchTenants(); 
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return tenants.filter(t => {
      const matchSearch = !q || 
        t.name?.toLowerCase().includes(q) || 
        t.nif?.toLowerCase().includes(q) || 
        t.email?.toLowerCase().includes(q);
      const matchPlan = planFilter === 'all' || t.planId === planFilter;
      const matchChurn = churnFilter === 'all' || t.churnRisk === churnFilter;
      return matchSearch && matchPlan && matchChurn;
    });
  }, [tenants, search, planFilter, churnFilter]);

  const stats = useMemo(() => ({
    total: tenants.length,
    active: tenants.filter(t => t.subscriptionStatus === 'active').length,
    highRisk: tenants.filter(t => t.churnRisk === 'high').length,
  }), [tenants]);

  return (
    <div>
      {/* Header */}
      <div className="sm:flex sm:items-center mb-8">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold text-gray-900">Empresas Registradas</h1>
          <p className="mt-1 text-sm text-gray-500">
            Lista completa de clientes SaaS, planes y estados de suscripción.
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 flex gap-3">
          <button
            onClick={() => fetchTenants(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button className="stripe-gradient text-white px-4 py-2 rounded-md text-sm font-semibold shadow-sm hover:opacity-90 transition-all">
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="stripe-card p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total Empresas</p>
        </div>
        <div className="stripe-card p-4 text-center">
          <p className="text-2xl font-bold text-green-600">{stats.active}</p>
          <p className="text-xs text-gray-500 mt-0.5">Activas</p>
        </div>
        <div className="stripe-card p-4 text-center">
          <p className="text-2xl font-bold text-red-500">{stats.highRisk}</p>
          <p className="text-xs text-gray-500 mt-0.5">Riesgo Alto</p>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="stripe-card p-4 mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] sm:text-sm transition-all"
              placeholder="Buscar por nombre, NIF o email..."
            />
          </div>
          <button
            onClick={() => setShowFilters(f => !f)}
            className={`flex items-center px-3 py-2 border rounded-md text-sm font-medium transition-colors gap-2 ${showFilters ? 'border-[var(--primary)] text-[var(--primary)] bg-blue-50' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            <Filter className="h-4 w-4" />
            Filtros
            <ChevronDown className={`h-3 w-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Plan</label>
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="text-sm border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              >
                <option value="all">Todos</option>
                <option value="autonomo">Autónomo</option>
                <option value="pro">Pro</option>
                <option value="business">Business</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Riesgo Churn</label>
              <select
                value={churnFilter}
                onChange={(e) => setChurnFilter(e.target.value)}
                className="text-sm border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              >
                <option value="all">Todos</option>
                <option value="low">Bajo</option>
                <option value="medium">Medio</option>
                <option value="high">Alto</option>
              </select>
            </div>
            {(planFilter !== 'all' || churnFilter !== 'all' || search) && (
              <button
                onClick={() => { setSearch(''); setPlanFilter('all'); setChurnFilter('all'); }}
                className="self-end text-xs font-semibold text-[var(--primary)] hover:underline pb-1.5"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results count */}
      {(search || planFilter !== 'all' || churnFilter !== 'all') && (
        <p className="text-xs text-gray-500 mb-3 ml-1">
          Mostrando <strong>{filtered.length}</strong> de {tenants.length} empresas
        </p>
      )}

      {/* Table */}
      <div className="stripe-card overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Empresa / Datos</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Volumen</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Plan</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Riesgo Churn</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Fecha Alta</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {loading ? (
              [1, 2, 3, 4, 5].map(i => (
                <tr key={i} className="animate-pulse">
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-3/4 mb-2" /><div className="h-3 bg-gray-100 rounded w-1/2" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-1/2" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-1/2" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-1/3" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-1/4" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-1/3" /></td>
                  <td className="px-6 py-4" />
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <Users className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm font-medium">
                    {search || planFilter !== 'all' || churnFilter !== 'all' 
                      ? 'No hay empresas que coincidan con los filtros' 
                      : 'No hay empresas registradas'}
                  </p>
                </td>
              </tr>
            ) : filtered.map((tenant) => (
              <tr key={tenant._id} className="hover:bg-gray-50 transition-colors cursor-pointer group">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-blue-50 rounded-full flex items-center justify-center text-[var(--primary)] font-bold text-lg border border-blue-100">
                      {(tenant.name || '?').substring(0, 1).toUpperCase()}
                    </div>
                    <div className="ml-3">
                      <div className="text-sm font-bold text-gray-900 group-hover:text-[var(--primary)] transition-colors">
                        {tenant.name}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        <span className="font-mono bg-gray-100 px-1 rounded">{tenant.nif || 'Sin NIF'}</span>
                        <span className="mx-2 text-gray-300">|</span>
                        {tenant.email}
                        {tenant.phone && <><span className="mx-2 text-gray-300">|</span>{tenant.phone}</>}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col gap-1 text-sm">
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                      <strong>{tenant.clientsCount || 0}</strong> <span className="text-gray-500 text-xs">Clientes</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <span className="w-2 h-2 rounded-full bg-orange-400"></span>
                      <strong>{tenant.workersCount || 0}</strong> <span className="text-gray-500 text-xs">Cristaleros</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold capitalize shadow-sm border ${PLAN_COLORS[tenant.planId] ? PLAN_COLORS[tenant.planId] + ' border-transparent' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                    {tenant.planId || '—'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={tenant.subscriptionStatus} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <ChurnBadge risk={tenant.churnRisk} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
                  {tenant.createdAt ? new Date(tenant.createdAt).toLocaleDateString('es-ES') : '—'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button className="text-gray-300 hover:text-gray-600 p-1 rounded hover:bg-gray-100 transition-colors">
                    <MoreVertical className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
