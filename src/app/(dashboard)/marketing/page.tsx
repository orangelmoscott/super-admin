'use client';

import { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area
} from 'recharts';
import { Mail, TrendingUp, Users, ArrowRight, Zap, Send, Loader2 } from 'lucide-react';

const funnelData = [
  { name: 'Visitas Web', value: 12500, color: '#3b82f6' },
  { name: 'Registros', value: 3400, color: '#8b5cf6' },
  { name: 'Activan Trial', value: 1200, color: '#ec4899' },
  { name: 'Suscripción Pro', value: 450, color: '#10b981' },
];

const roiData = [
  { month: 'Ene', cac: 45, ltv: 320 },
  { month: 'Feb', cac: 42, ltv: 350 },
  { month: 'Mar', cac: 38, ltv: 390 },
  { month: 'Abr', cac: 40, ltv: 450 },
  { month: 'May', cac: 35, ltv: 510 },
];

export default function MarketingPage() {
  const [showModal, setShowModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSendCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/marketing/send-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, message }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`Campaña enviada con éxito a ${data.count} empresas.`);
        setShowModal(false);
        setSubject('');
        setMessage('');
      } else {
        alert('Error: ' + data.error);
      }
    } catch (_err) {
      alert('Error al enviar la campaña');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Marketing & Crecimiento</h1>
          <p className="text-[var(--muted)] mt-1">Embudo de ventas, rentabilidad Ads y campañas masivas.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-[var(--primary)] text-white px-4 py-2 rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity flex items-center shadow-md"
        >
          <Mail className="w-4 h-4 mr-2" />
          Nueva Campaña Masiva
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        
        {/* Sales Funnel */}
        <div className="stripe-card p-6 border-t-4 border-blue-500">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-semibold text-gray-900 flex items-center text-lg">
              <Users className="w-5 h-5 mr-2 text-blue-500" />
              Embudo de Conversión (Funnel)
            </h3>
            <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2 py-1 rounded-full">Últimos 30 días</span>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ left: 40, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#425466', fontSize: 13, fontWeight: 600}} 
                />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={32}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CAC vs LTV */}
        <div className="stripe-card p-6 border-t-4 border-green-500">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-semibold text-gray-900 flex items-center text-lg">
              <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
              Rentabilidad de Ads (CAC vs LTV)
            </h3>
            <span className="text-xs font-bold bg-green-50 text-green-700 px-2 py-1 rounded-full">YTD</span>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={roiData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLtv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCac" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Area type="monotone" dataKey="ltv" name="LTV (€)" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorLtv)" />
                <Area type="monotone" dataKey="cac" name="CAC (€)" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorCac)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Integrations (Updated per user request) */}
      <h2 className="text-xl font-bold text-gray-900 mb-6">Canales Digitales & Analítica</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="stripe-card p-6 flex flex-col justify-between group hover:border-blue-600 transition-colors">
          <div>
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 text-blue-600 group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-lg text-gray-900">Google Ads</h4>
            <p className="text-sm text-gray-600 mt-2">Seguimiento de campañas de búsqueda. Importa el gasto real para calcular el CAC automáticamente.</p>
          </div>
          <a 
            href="https://ads.google.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="mt-6 text-sm font-bold text-blue-600 flex items-center hover:underline cursor-pointer"
          >
            Conectar Ads <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </div>

        <div className="stripe-card p-6 flex flex-col justify-between group hover:border-blue-800 transition-colors">
          <div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 text-blue-800 group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-lg text-gray-900">Meta Ads (Facebook/IG)</h4>
            <p className="text-sm text-gray-600 mt-2">Analítica de anuncios en redes sociales. Visualiza el alcance y los clics de tus campañas visuales.</p>
          </div>
          <a 
            href="https://adsmanager.facebook.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="mt-6 text-sm font-bold text-blue-800 flex items-center hover:underline cursor-pointer"
          >
            Sincronizar Meta <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </div>

        <div className="stripe-card p-6 flex flex-col justify-between group hover:border-green-600 transition-colors">
          <div>
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-4 text-green-600 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-lg text-gray-900">Google Analytics (GA4)</h4>
            <p className="text-sm text-gray-600 mt-2">Flujo de visitantes en tiempo real. Mira cuántas empresas están en tu landing page ahora mismo.</p>
          </div>
          <a 
            href="https://analytics.google.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="mt-6 text-sm font-bold text-green-600 flex items-center hover:underline cursor-pointer"
          >
            Ver Dashboard GA4 <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </div>

      </div>

      {/* Campaign Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">Nueva Campaña de Email Masiva</h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 font-bold text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSendCampaign}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Asunto del Correo</label>
                  <input 
                    required
                    type="text" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    placeholder="Ej: Nueva funcionalidad: Optimización de rutas"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Mensaje (HTML soportado)</label>
                  <textarea 
                    required
                    rows={8}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono text-sm"
                    placeholder="Escribe tu mensaje aquí..."
                  />
                </div>
                <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
                  <Zap className="w-5 h-5 text-blue-600 mt-0.5" />
                  <p className="text-xs text-blue-700 leading-relaxed">
                    Este mensaje se enviará individualmente a todos los administradores de las empresas registradas en Glassy SaaS. 
                    Asegúrate de que el contenido sea relevante para evitar ser marcado como spam.
                  </p>
                </div>
              </div>
              <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 rounded-b-2xl">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={sending}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {sending ? 'Enviando...' : 'Lanzar Campaña'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
