'use client';

import { useEffect, useState, useMemo } from 'react';
import { 
  Search, 
  RefreshCw,
  FileText,
  Download,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2
} from 'lucide-react';
import { Invoice } from '@/types';

function StatusBadge({ status }: { status: string }) {
  if (status === 'paid') return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800">
      <CheckCircle2 className="w-3 h-3 mr-1" /> Pagada
    </span>
  );
  if (status === 'open') return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800">
      <Clock className="w-3 h-3 mr-1" /> Pendiente
    </span>
  );
  if (status === 'uncollectible' || status === 'void') return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800">
      <AlertCircle className="w-3 h-3 mr-1" /> Anulada
    </span>
  );
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-800 capitalize">
      {status}
    </span>
  );
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchInvoices = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else if (!loading) setLoading(true);
    try {
      const res = await fetch('/api/invoices');
      const data = await res.json();
      setInvoices(data || []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const processInvoice = async (id: string) => {
    try {
      setProcessing(id);
      const res = await fetch(`/api/invoices/process/${id}`, { method: 'POST' });
      const data = await res.json();
      
      if (data.success) {
        fetchInvoices();
        alert('Factura procesada con éxito y enviada vía VeriFactu.');
      } else {
        alert('Error: ' + (data.error || 'No se pudo procesar la factura'));
      }
    } catch {
      alert('Error en la comunicación con el servidor');
    } finally {
      setProcessing(null);
    }
  };

  useEffect(() => { 
    fetchInvoices(); 
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return invoices.filter(inv => {
      if (!q) return true;
      return inv.number?.toLowerCase().includes(q) || 
             inv.customerName?.toLowerCase().includes(q) || 
             inv.customerEmail?.toLowerCase().includes(q);
    });
  }, [invoices, search]);

  const totalPaid = useMemo(() => {
    return invoices.filter(i => i.status === 'paid').reduce((acc, curr) => acc + curr.amountPaid, 0);
  }, [invoices]);

  const totalPending = useMemo(() => {
    return invoices.filter(i => i.status === 'open').reduce((acc, curr) => acc + curr.amountDue, 0);
  }, [invoices]);

  return (
    <div>
      {/* Header */}
      <div className="sm:flex sm:items-center mb-8">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold text-gray-900">Facturación & VeriFactu</h1>
          <p className="mt-1 text-sm text-gray-500">
            Visualiza, descarga y administra las facturas generadas por las suscripciones de tus clientes.
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 flex gap-3">
          <button
            onClick={() => fetchInvoices(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="stripe-card p-4">
          <p className="text-xs text-gray-500 mt-0.5">Total Facturado Pagado</p>
          <p className="text-2xl font-bold text-green-600 font-mono mt-1">{totalPaid.toFixed(2)} €</p>
        </div>
        <div className="stripe-card p-4">
          <p className="text-xs text-gray-500 mt-0.5">Pendiente de Cobro</p>
          <p className="text-2xl font-bold text-yellow-600 font-mono mt-1">{totalPending.toFixed(2)} €</p>
        </div>
      </div>

      {/* Search */}
      <div className="stripe-card p-4 mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-sm transition-all"
            placeholder="Buscar por número de factura, cliente o email..."
          />
        </div>
      </div>

      {/* Table */}
      <div className="stripe-card overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nº Factura</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Cliente</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Importe</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado Pago</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">VeriFactu</th>
              <th className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {loading ? (
              [1, 2, 3, 4, 5].map(i => (
                <tr key={i} className="animate-pulse">
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-1/2" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-3/4 mb-1" /><div className="h-3 bg-gray-100 rounded w-1/2" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-1/2" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-1/2" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-1/2" /></td>
                  <td className="px-6 py-4" />
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm font-medium">No se encontraron facturas</p>
                </td>
              </tr>
            ) : filtered.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-mono text-[var(--primary)] font-semibold">{inv.number || 'Borrador'}</span>
                  <div className="text-[10px] text-gray-400">{new Date(inv.created * 1000).toLocaleDateString()}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-bold text-gray-900">{inv.customerName}</div>
                  <div className="text-xs text-gray-500">{inv.customerEmail}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-bold text-gray-700">
                  {inv.amountDue.toFixed(2)} €
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={inv.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {inv.verifactuSent ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">
                      ✅ PROCESADO
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-500">
                      ⏸ PENDIENTE
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      title="Procesar con VeriFactu y Enviar"
                      className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => processInvoice(inv.id)}
                      disabled={processing === inv.id || inv.verifactuSent}
                    >
                      {processing === inv.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      {inv.verifactuSent ? 'REENVIAR' : 'PROCESAR'}
                    </button>
                    {inv.pdfUrl && (
                      <a 
                        href={inv.pdfUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        title="Ver Factura Stripe"
                        className="text-gray-400 hover:text-[var(--primary)] p-1.5 rounded bg-gray-50 hover:bg-blue-50 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
