'use client';

import { useEffect, useState, useCallback } from 'react';
import { 
  CreditCard, 
  RefreshCw, 
  Clock, 
  CheckCircle2,
  Calendar,
  AlertCircle,
  XCircle,
  TrendingUp
} from 'lucide-react';
import type Stripe from 'stripe';

interface StripeData {
  subscriptions: Stripe.Subscription[];
  payments: Stripe.PaymentIntent[];
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'active') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200">
      <CheckCircle2 className="w-3 h-3" /> Activa
    </span>
  );
  if (status === 'past_due') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700 border border-yellow-200">
      <AlertCircle className="w-3 h-3" /> Pago Pendiente
    </span>
  );
  if (status === 'canceled') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
      <XCircle className="w-3 h-3" /> Cancelada
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-600">
      {status}
    </span>
  );
}

export default function SubscriptionsPage() {
  const [data, setData] = useState<StripeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else if (!loading) setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/subscriptions');
      if (!res.ok) throw new Error('Error al conectar con Stripe');
      const d = await res.json();
      if (d.error) throw new Error(d.error);
      setData(d);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error desconocido';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Compute MRR from active subscriptions
  const mrr = data?.subscriptions?.reduce((acc: number, sub: Stripe.Subscription) => {
    const price = sub.items?.data?.[0]?.price;
    if (!price) return acc;
    const amount = (price.unit_amount || 0) / 100;
    // Normalize to monthly
    if (price.recurring?.interval === 'year') return acc + (amount / 12);
    return acc + amount;
  }, 0) ?? 0;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="h-8 w-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 text-sm">Conectando con Stripe Billing...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center stripe-card p-8">
        <XCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="font-semibold text-gray-800">No se pudo conectar con Stripe</p>
        <p className="text-xs text-gray-500 mt-1 mb-4 font-mono">{error}</p>
        <button
          onClick={() => fetchData(true)}
          className="text-sm font-semibold text-[var(--primary)] hover:underline"
        >
          Reintentar
        </button>
      </div>
    </div>
  );

  if (!data) return null;

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Suscripciones</h1>
          <p className="text-[var(--muted)] text-sm mt-1">Monitoriza ingresos y pagos de Stripe en tiempo real.</p>
        </div>
        <button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          className="flex items-center text-sm font-semibold text-[var(--primary)] hover:bg-white px-3 py-2 rounded-md transition-colors border border-transparent hover:border-gray-200 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Actualizando...' : 'Actualizar'}
        </button>
      </div>

      {/* MRR Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="stripe-card p-6">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-5 h-5 text-[var(--primary)]" />
            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">LIVE</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{mrr.toFixed(2)}€</p>
          <p className="text-xs text-gray-500 font-medium mt-1">MRR Estimado</p>
        </div>
        <div className="stripe-card p-6">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{data.subscriptions.length}</p>
          <p className="text-xs text-gray-500 font-medium mt-1">Suscripciones Activas</p>
        </div>
        <div className="stripe-card p-6">
          <div className="flex items-center justify-between mb-2">
            <CreditCard className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{data.payments.length}</p>
          <p className="text-xs text-gray-500 font-medium mt-1">Últimas Transacciones</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Subscriptions */}
        <div className="stripe-card overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-blue-500" />
              Suscripciones Activas
            </h3>
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-bold">LIVE</span>
          </div>
          <div className="divide-y divide-gray-50">
            {data.subscriptions.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No hay suscripciones activas</div>
            ) : data.subscriptions.map((sub: Stripe.Subscription) => {
              const customer = sub.customer as Stripe.Customer;
              const price = sub.items?.data?.[0]?.price;
              const interval = price?.recurring?.interval === 'year' ? 'Anual' : 'Mensual';
              const amount = price?.unit_amount ? (price.unit_amount / 100).toFixed(2) : '—';
              return (
                <div key={sub.id} className="p-5 hover:bg-gray-50 transition-colors flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center mr-3 text-[var(--primary)] font-bold text-sm shrink-0">
                      {(customer?.email || 'S').substring(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-900">{customer?.email || customer?.name || 'Cliente Stripe'}</div>
                      <div className="text-xs text-gray-400 flex items-center mt-0.5">
                        <Calendar className="w-3 h-3 mr-1" />
                        Próx. cobro: {new Date(((sub as any).current_period_end || 0) * 1000).toLocaleDateString('es-ES')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-sm font-bold text-[var(--primary)]">{amount}€</div>
                    <div className="text-xs text-gray-400">{interval}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="stripe-card overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center">
              <CreditCard className="w-5 h-5 mr-2 text-purple-500" />
              Últimas Transacciones
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {data.payments.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No hay transacciones recientes</div>
            ) : data.payments.map((payment: Stripe.PaymentIntent) => (
              <div key={payment.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <div className="text-sm font-bold text-gray-900">
                    {payment.description || 'Pago Recibido'}
                  </div>
                  <div className="text-xs text-gray-400 font-mono mt-0.5">{payment.id.substring(0, 16)}...</div>
                  <div className="mt-1">
                    <StatusBadge status={payment.status} />
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className={`text-sm font-bold ${payment.status === 'succeeded' ? 'text-green-600' : 'text-gray-600'}`}>
                    {payment.status === 'succeeded' ? '+' : ''}{(payment.amount / 100).toFixed(2)}€
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {new Date(payment.created * 1000).toLocaleDateString('es-ES')}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 bg-gray-50 text-center">
            <a
              href="https://dashboard.stripe.com/payments"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[var(--primary)] hover:underline uppercase tracking-widest inline-flex items-center gap-1"
            >
              Ver todo en Stripe →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
