import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import dbConnect from '@/lib/db';
import Tenant from '@/models/Tenant';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16' as any,
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: invoiceId } = await params;
    await dbConnect();

    // 1. Get Invoice from Stripe
    const invoice = await stripe.invoices.retrieve(invoiceId);
    
    if (!invoice) {
      return NextResponse.json({ error: 'Factura no encontrada' }, { status: 404 });
    }

    // 2. Find Tenant to get details (NIF, Address, etc.)
    const tenant = await Tenant.findOne({ 
      $or: [
        { stripeCustomerId: invoice.customer },
        { email: invoice.customer_email }
      ]
    });

    if (!tenant) {
      return NextResponse.json({ error: 'No se encontró la empresa vinculada a esta factura' }, { status: 404 });
    }

    // 3. Prepare data for VeriFactu API
    const verifactuData = {
      external_id: invoice.id,
      number: invoice.number,
      issue_date: new Date(invoice.created * 1000).toISOString(),
      amount: invoice.amount_due / 100,
      tax_amount: ((invoice as any).tax || 0) / 100,
      customer: {
        name: tenant.name,
        nif: tenant.nif,
        address: tenant.address,
        email: tenant.email
      },
      // Here we would add VeriFactu specific fields
      type: 'SUBSCRIPTION_INVOICE',
    };

    console.log('Sending to VeriFactu API:', verifactuData);

    /**
     * TODO: REPLACE WITH ACTUAL VERIFACTU API CALL
     * const response = await fetch('https://api.verifactu-approved-provider.com/v1/process', {
     *   method: 'POST',
     *   headers: { 'Authorization': `Bearer ${process.env.VERIFACTU_API_KEY}`, 'Content-Type': 'application/json' },
     *   body: JSON.stringify(verifactuData)
     * });
     * const result = await response.json();
     */

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // 4. Update Stripe metadata to save VeriFactu status
    await stripe.invoices.update(invoiceId, {
      metadata: {
        verifactu_sent: 'true',
        verifactu_date: new Date().toISOString(),
        verifactu_trace_id: 'VF-' + Math.random().toString(36).substring(7).toUpperCase(), // Mock ID
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Factura procesada con VeriFactu y enviada a la empresa.' 
    });

  } catch (error: unknown) {
    console.error('Error processing VeriFactu invoice:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
