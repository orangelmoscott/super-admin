import { NextResponse } from 'next/server';
import stripe from '@/lib/stripe';

export async function GET() {
  try {
    // Fetch active subscriptions with full expansion
    const subscriptions = await stripe.subscriptions.list({
      limit: 20,
      status: 'active',
      expand: ['data.customer', 'data.items.data.price'],
    });

    // Fetch last 20 payment intents
    const payments = await stripe.paymentIntents.list({
      limit: 20,
    });

    return NextResponse.json({
      payments: payments.data,
      subscriptions: subscriptions.data,
    });
  } catch (error: unknown) {
    console.error('Stripe API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
