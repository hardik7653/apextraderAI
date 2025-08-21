
import { NextResponse, type NextRequest } from 'next/server';
import { auth as getAdminAuth } from './lib/firebase-admin';
import type { User } from 'firebase/auth';

// This forces the middleware to run on the Node.js runtime instead of the Edge runtime.
export const runtime = 'nodejs';

async function getAuthenticatedUser(request: NextRequest): Promise<User | null> {
    const session = request.cookies.get('session')?.value;
    if (!session) {
        return null;
    }
    try {
        const decodedIdToken = await getAdminAuth.verifySessionCookie(session, true);
        // Reconstruct the User object for server-side use.
        // Note: some client-side specific fields and methods are stubbed.
        const user: User = {
            ...decodedIdToken,
            uid: decodedIdToken.uid,
            email: decodedIdToken.email,
            emailVerified: decodedIdToken.email_verified || false,
            displayName: decodedIdToken.name,
            photoURL: decodedIdToken.picture,
            phoneNumber: decodedIdToken.phone_number,
            isAnonymous: false,
            providerId: 'firebase',
            // Stub methods and properties that are not available in the decoded token
            metadata: {},
            providerData: [],
            refreshToken: '',
            tenantId: null,
            delete: async () => {},
            getIdToken: async () => session,
            getIdTokenResult: async () => ({
                token: session,
                expirationTime: new Date(decodedIdToken.exp * 1000).toISOString(),
                authTime: new Date(decodedIdToken.auth_time * 1000).toISOString(),
                issuedAtTime: new Date(decodedIdToken.iat * 1000).toISOString(),
                signInProvider: decodedIdToken.firebase.sign_in_provider,
                signInSecondFactor: null,
                claims: decodedIdToken,
            }),
            reload: async () => {},
            toJSON: () => decodedIdToken,
        };
        return user;
    } catch (error) {
        console.warn('Failed to verify session cookie:', error);
        // Clear the invalid cookie
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('session');
        return null;
    }
}


export async function middleware(request: NextRequest) {
    const user = await getAuthenticatedUser(request);
    const { pathname } = request.nextUrl;

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');

    if (isAuthPage) {
        if (user) {
            // If the user is logged in, redirect them away from auth pages
            return NextResponse.redirect(new URL('/', request.url));
        }
        // User is not logged in and is on an auth page, allow it.
        return NextResponse.next();
    }
    
    if (!user) {
        // If the user is not logged in and not on an auth page, redirect to login
        const url = new URL('/login', request.url);
        url.searchParams.set('next', pathname);
        return NextResponse.redirect(url);
    }
    
    // Pass user object to the page components via request headers
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user', JSON.stringify(user));
    
    return NextResponse.next({
        request: {
            headers: requestHeaders,
        },
    });
}

// Match all routes except for static assets and special Next.js folders.
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images).*)'],
};
