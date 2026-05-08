import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import dbConnect from '@/lib/db';
import Tenant from '@/models/Tenant';

export async function POST(request: Request) {
  try {
    const { subject, message } = await request.json();

    if (!subject || !message) {
      return NextResponse.json({ error: 'Asunto y mensaje son requeridos' }, { status: 400 });
    }

    await dbConnect();

    // 1. Get all tenant emails
    const tenants = await Tenant.find({}, 'email name');
    const emails = [...new Set(tenants.map(t => t.email).filter(Boolean))];

    if (emails.length === 0) {
      return NextResponse.json({ success: true, count: 0, message: 'No hay destinatarios' });
    }

    // 2. Configure Transporter (using environment variables)
    // The user will need to fill these in .env.local
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '465'),
      secure: true, 
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // 3. Send emails
    // For large lists, this should be a background job (Queues), 
    // but for initial mass mailing in Super Admin we can do it in a loop for small/medium sizes.
    
    let sentCount = 0;
    const sendPromises = emails.map(async (email) => {
      try {
        await transporter.sendMail({
          from: `"Glassy SaaS Admin" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: subject,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
              <h2 style="color: #2563eb;">Hola de parte del equipo de Glassy</h2>
              <div style="line-height: 1.6; font-size: 16px;">
                ${message}
              </div>
              <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
              <p style="font-size: 12px; color: #999;">
                Has recibido este correo porque eres administrador de una empresa registrada en Glassy SaaS.
              </p>
            </div>
          `
        });
        sentCount++;
      } catch (err) {
        console.error(`Failed to send email to ${email}:`, err);
      }
    });

    await Promise.all(sendPromises);

    return NextResponse.json({ 
      success: true, 
      count: sentCount,
      total: emails.length 
    });

  } catch (error: unknown) {
    console.error('Campaign Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
