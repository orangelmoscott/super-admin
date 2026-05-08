'use client';

import { useEffect, useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Map, Cpu, Database, Network } from 'lucide-react';

interface UsageStats {
  usageData: {
    name: string;
    value: number;
    color: string;
  }[];
  infrastructure: {
    mapboxCalls: number;
    mapboxLimit: number;
    dbSizeMb: number;
    dbSizeLimitMb: number;
    backendLatency: number;
  };
}

export default function UsagePage() {
  const [data, setData] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/usage')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 text-gray-500">Analizando consumo de infraestructura...</div>;
  if (!data) return null;

  const { usageData, infrastructure } = data;
  const mapboxPercentage = (infrastructure.mapboxCalls / infrastructure.mapboxLimit) * 100;
  const dbPercentage = (infrastructure.dbSizeMb / infrastructure.dbSizeLimitMb) * 100;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Rendimiento de Recursos</h1>
        <p className="text-[var(--muted)] text-sm">Monitoreo técnico de llamadas a API y uso de base de datos.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* API Usage Breakdown */}
        <div className="lg:col-span-2 stripe-card p-6">
          <h3 className="font-semibold text-gray-900 mb-8 flex items-center">
            <Network className="w-5 h-5 mr-2 text-[var(--primary)]" />
            Consumo de APIs y Funciones Internas
          </h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usageData} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#425466', fontSize: 13, fontWeight: 500}} 
                />
                <Tooltip 
                  cursor={{fill: '#f6f9fc'}}
                  contentStyle={{borderRadius: '8px', border: '1px solid #e6ebf1'}}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                  {usageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Real-time Health Cards */}
        <div className="space-y-6">
          <div className="stripe-card p-6 border-l-4 border-blue-500">
            <div className="flex items-center mb-4">
              <Map className="w-5 h-5 text-blue-500 mr-2" />
              <h4 className="font-bold text-sm text-gray-900">Mapbox Logistics</h4>
            </div>
            <p className="text-2xl font-bold text-gray-900">{infrastructure.mapboxCalls.toLocaleString()}</p>
            <p className="text-xs text-gray-500 font-medium">Llamadas este mes / {infrastructure.mapboxLimit.toLocaleString()}</p>
            <div className="mt-4 w-full bg-gray-100 rounded-full h-1.5">
              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${mapboxPercentage}%` }}></div>
            </div>
          </div>

          <div className="stripe-card p-6 border-l-4 border-green-500">
            <div className="flex items-center mb-4">
              <Database className="w-5 h-5 text-green-500 mr-2" />
              <h4 className="font-bold text-sm text-gray-900">MongoDB Storage</h4>
            </div>
            <p className="text-2xl font-bold text-gray-900">{infrastructure.dbSizeMb}MB</p>
            <p className="text-xs text-gray-500 font-medium">Uso del Clúster SaaS / {(infrastructure.dbSizeLimitMb / 1024).toFixed(1)}GB</p>
            <div className="mt-4 w-full bg-gray-100 rounded-full h-1.5">
              <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${dbPercentage}%` }}></div>
            </div>
          </div>

          <div className="stripe-card p-6 border-l-4 border-purple-500">
            <div className="flex items-center mb-4">
              <Cpu className="w-5 h-5 text-purple-500 mr-2" />
              <h4 className="font-bold text-sm text-gray-900">Backend Resp.</h4>
            </div>
            <p className="text-2xl font-bold text-gray-900">{infrastructure.backendLatency}ms</p>
            <p className="text-xs text-gray-500 font-medium">Latencia Media (Hetzner VPS)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
