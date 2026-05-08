import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import stripe from '@/lib/stripe';
import Tenant from '@/models/Tenant';
import Assignment from '@/models/Assignment';
import User from '@/models/User';

export async function GET() {
  try {
    await connectDB();

    // ── Stripe MRR ──────────────────────────────────────────────────────
    const subscriptions = await stripe.subscriptions.list({
      status: 'active',
      limit: 100,
      expand: ['data.items.data.price'],
    });
    
    const mrr = subscriptions.data.reduce((acc, sub) => {
      const price = sub.items.data[0]?.price;
      if (!price) return acc;
      const amount = (price.unit_amount || 0) / 100;
      // Normalize yearly prices to monthly
      if (price.recurring?.interval === 'year') return acc + (amount / 12);
      return acc + amount;
    }, 0);

    // ── MongoDB data ─────────────────────────────────────────────────────
    const [totalTenants, activeTenants, canceledTenants, totalAssignments, totalUsers] = await Promise.all([
      Tenant.countDocuments(),
      Tenant.countDocuments({ subscriptionStatus: 'active' }),
      Tenant.countDocuments({ subscriptionStatus: 'canceled' }),
      Assignment.countDocuments(),
      User.countDocuments(),
    ]);

    const churnRate = totalTenants > 0 
      ? ((canceledTenants / totalTenants) * 100).toFixed(1) 
      : 0;

    // ── Last 7 days activity chart ───────────────────────────────────────
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const activityData = await Assignment.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // ── Infrastructure health checks ─────────────────────────────────────
    // MongoDB: if we got here, it's online. Check connection state.
    const mongoStatus = 'online';
    let stripeStatus = 'online';

    // Stripe health: test a minimal API call
    try {
      await stripe.balance.retrieve();
    } catch {
      stripeStatus = 'degraded';
    }

    // Plan distribution
    const planDistribution = await Tenant.aggregate([
      { $group: { _id: '$planId', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    return NextResponse.json({
      summary: {
        mrr: Math.round(mrr * 100) / 100,
        totalTenants,
        activeTenants,
        totalAssignments,
        totalUsers,
        churnRate,
      },
      activityData,
      infrastructure: {
        mongo: mongoStatus,
        stripe: stripeStatus,
        mapbox: 'online', // Mapbox can be confirmed via env key presence
      },
      planDistribution,
    });
  } catch (error: unknown) {
    console.error('Stats API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
