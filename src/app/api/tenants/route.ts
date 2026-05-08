import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Tenant from '@/models/Tenant';

export async function GET() {
  try {
    await connectDB();
    
    // Obtener los tenants y hacer un join con assignments para ver la última actividad,
    // y con clients para saber cuántos tienen, y con users para los cristaleros.
    const tenants = await Tenant.aggregate([
      {
        $lookup: {
          from: 'assignments', 
          localField: '_id',
          foreignField: 'tenantId',
          as: 'assignments'
        }
      },
      {
        $lookup: {
          from: 'clients',
          localField: '_id',
          foreignField: 'tenantId',
          as: 'clientsList'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: 'tenantId',
          as: 'usersList'
        }
      },
      {
        $addFields: {
          lastActivity: { $max: "$assignments.createdAt" },
          clientsCount: {
            $size: {
              $filter: {
                input: "$clientsList",
                as: "client",
                cond: { $ne: ["$$client.isDeleted", true] }
              }
            }
          },
          workersCount: {
            $size: {
              $filter: {
                input: "$usersList",
                as: "user",
                cond: { 
                  $and: [
                    { $eq: ["$$user.role", "cristalero"] },
                    { $ne: ["$$user.isDeleted", true] }
                  ]
                }
              }
            }
          }
        }
      },
      {
        $project: {
          assignments: 0,
          clientsList: 0,
          usersList: 0
        }
      },
      {
        $sort: { createdAt: -1 }
      }
    ]);

    const now = new Date();
    
    // Calcular score de Churn Risk
    const dataWithChurnRisk = tenants.map(t => {
      let churnRisk = 'high'; // Default if no activity
      
      if (t.lastActivity) {
        const diffMs = now.getTime() - new Date(t.lastActivity).getTime();
        const daysSinceLastActivity = Math.floor(diffMs / (1000 * 3600 * 24));
        
        if (daysSinceLastActivity <= 14) {
          churnRisk = 'low';
        } else if (daysSinceLastActivity <= 30) {
          churnRisk = 'medium';
        }
      }
      
      return { ...t, churnRisk };
    });

    return NextResponse.json(dataWithChurnRisk);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
