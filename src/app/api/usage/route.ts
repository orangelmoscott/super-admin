import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Assignment from '@/models/Assignment';
import Tenant from '@/models/Tenant';

export async function GET() {
  try {
    await connectDB();
    
    // Analytics inference based on our database size
    const totalAssignments = await Assignment.countDocuments();
    const activeTenants = await Tenant.countDocuments({ subscriptionStatus: 'active' });
    
    // Usage approximations based on core operations
    const usageData = [
      { name: 'Operaciones Asignadas', value: totalAssignments, color: '#635bff' },
      { name: 'Llamadas a Mapbox', value: Math.floor(totalAssignments * 2.5), color: '#00d4ff' }, 
      { name: 'Facturas Generadas', value: activeTenants * 2, color: '#24b47e' },
      { name: 'Geolocalizaciones', value: totalAssignments * 4, color: '#f5a623' },
    ];

    // Infrastructure mocks + logic
    return NextResponse.json({
      usageData,
      infrastructure: {
        mapboxCalls: Math.floor(totalAssignments * 2.5) + 520, // Activity + baseline
        mapboxLimit: 50000,
        dbSizeMb: ((totalAssignments * 5) / 1024).toFixed(2), // Estimated 5KB per doc
        dbSizeLimitMb: 5120, // 5GB limit usually on free/starter tiers
        backendLatency: Math.floor(Math.random() * (135 - 75 + 1) + 75), // Random variation ms
      }
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
