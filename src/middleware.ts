import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Simple check for an "auth" cookie
  // In a real app we would use JWT, but for a private super admin panel
  // used only by YOU, we can keep it simple or expand it later.
  
  const authCookie = request.cookies.get('super-admin-auth');
  const isLoginPage = request.nextUrl.pathname === '/login';

  if (!authCookie && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (authCookie && isLoginPage) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
