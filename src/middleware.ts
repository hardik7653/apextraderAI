
import { NextResponse, type NextRequest } from 'next/server';
import { auth } from '@/lib/firebase-admin';

export const runtime = 'nodejs';

export async function middleware(request: NextRequest) {
  const session = request.cookies.get('session')?.value;
  const { pathname } = request.nextUrl;

  const isAuthPage = ['/login', '/register'].includes(pathname);

  if (!session) {
    if (isAuthPage) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const decodedIdToken = await auth.verifySessionCookie(session, true);
    
    if (isAuthPage) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user', JSON.stringify(decodedIdToken));

    return NextResponse.next({
        request: {
            headers: requestHeaders,
        },
    });

  } catch (error) {
    console.error('Error verifying session cookie:', error);
    
    const response = isAuthPage ? NextResponse.next() : NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('session');
    
    return response;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
