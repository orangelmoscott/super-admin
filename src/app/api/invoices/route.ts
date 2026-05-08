import { NextResponse } from 'next/server';
import stripe from '@/lib/stripe';
import Stripe from 'stripe';
import connectDB from '@/lib/db';
import Tenant from '@/models/Tenant';

export async function GET() {
  try {
    await connectDB();
    
    // Fetch last 100 invoices from Stripe
    const invoicesResponse = await stripe.invoices.list({
      limit: 100,
    });

    // Optionally join with Tenant data from DB for better UX
    // We get all tenants to map stripeCustomerId or email
    const tenants = await Tenant.find({}, 'name email stripeCustomerId').lean();
    
    const invoicesData = invoicesResponse.data.map((inv: Stripe.Invoice) => {
      // Find matching tenant by Stripe Customer ID or Email
      const tenantMatch = tenants.find((t) => 
        (t.stripeCustomerId && t.stripeCustomerId === inv.customer) || 
        (t.email && t.email === inv.customer_email)
      );

      return {
        id: inv.id,
        number: inv.number,
        customerId: inv.customer,
        customerEmail: inv.customer_email,
        customerName: inv.customer_name || (tenantMatch ? tenantMatch.name : 'Empresa Desconocida'),
        amountDue: inv.amount_due / 100,
        amountPaid: inv.amount_paid / 100,
        status: inv.status, 
        created: inv.created,
        pdfUrl: inv.invoice_pdf,
        hostedUrl: inv.hosted_invoice_url,
        // Check metadata for VeriFactu status
        verifactuSent: inv.metadata?.verifactu_sent === 'true',
        verifactuDate: inv.metadata?.verifactu_date || null
      };
    });

    return NextResponse.json(invoicesData);
  } catch (error: unknown) {
    console.error('Invoices API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
