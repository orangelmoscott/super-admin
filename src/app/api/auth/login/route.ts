import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();
  const { password } = body;

  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'glassy-admin-2025';

  if (password === ADMIN_PASSWORD) {
    const response = NextResponse.json({ success: true });
    
    // Set a secure cookie for 30 days
    response.cookies.set('super-admin-auth', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: '/',
    });

    return response;
  }

  return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
}
