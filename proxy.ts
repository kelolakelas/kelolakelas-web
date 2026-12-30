import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { hasTenantContext, PARENT_DESTINATION, UNKNOWN_DESTINATION } from './lib/auth-routing';

const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || 'auth_token';

// Routes requiring authentication
const protectedRoutes = ['/dashboard', '/profile'];

// Routes accessible only to unauthenticated users
const publicRoutes = ['/login', '/register', '/forgot-password', '/reset-password'];

type TokenPayload = {
  exp?: number;
  is_parent?: boolean;
  tenant_id?: string;
};

function decodeTokenPayload(token: string): TokenPayload | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;

    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '='));
    return JSON.parse(decoded) as TokenPayload;
  } catch {
    return null;
  }
}

function getUsableTokenPayload(token: string | undefined) {
  if (!token) return null;
  const payload = decodeTokenPayload(token);
  if (!payload || typeof payload.exp !== 'number' || payload.exp <= Math.floor(Date.now() / 1000)) {
    return null;
  }
  return payload;
}

/**
 * Enterprise-grade Next.js Proxy for Authentication and Route Protection
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const tokenPayload = getUsableTokenPayload(token);
  const isAuthenticated = tokenPayload !== null;

  const clearInvalidCookie = (response: NextResponse) => {
    if (token && !isAuthenticated) {
      response.cookies.delete(AUTH_COOKIE_NAME);
    }
    return response;
  };

  // Check route matches using early evaluation
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isParentRoute = pathname === '/dashboard/parent' || pathname.startsWith('/dashboard/parent/');
  const isTenantRoute = pathname === '/dashboard/tenant' || pathname.startsWith('/dashboard/tenant/');
  const isPublicRoute = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const expectedScope = request.headers.get('X-Tenant-UI-Scope');
  if (isTenantRoute && request.method === 'POST' && request.headers.has('Next-Action') && expectedScope) {
    const tenant = request.cookies.get(process.env.TENANT_ID_COOKIE_NAME || 'tenant_id')?.value || '';
    const currentScope = token ? createHash('sha256').update(JSON.stringify([token, tenant])).digest('hex') : '';
    if (expectedScope !== currentScope) return new NextResponse('Sesi tenant berubah. Muat ulang halaman.', { status: 409, headers: { 'X-Tenant-UI-Stale': '1', 'Cache-Control': 'no-store' } });
  }

  // 1. Unauthenticated user accessing a protected route -> Redirect to /login
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirectTo', `${pathname}${request.nextUrl.search}`);
    return clearInvalidCookie(NextResponse.redirect(loginUrl));
  }

  // Optimistic routing only; backend authorization remains authoritative.
  if (isTenantRoute && isAuthenticated) {
    if (tokenPayload?.is_parent) {
      return NextResponse.redirect(new URL(PARENT_DESTINATION, request.url));
    }
    if (!hasTenantContext(tokenPayload?.tenant_id)) {
      return NextResponse.redirect(new URL(UNKNOWN_DESTINATION, request.url));
    }
  }

  // Parent student management must not be reachable with a tenant session.
  if (isParentRoute && isAuthenticated && !tokenPayload?.is_parent) {
    const destination = tokenPayload?.tenant_id && hasTenantContext(tokenPayload.tenant_id)
      ? '/dashboard/tenant'
      : '/';
    return NextResponse.redirect(new URL(destination, request.url));
  }

  // 2. Authenticated user accessing a public route (e.g. /login) -> Redirect to /dashboard
  if (isPublicRoute && isAuthenticated) {
    const destination = tokenPayload?.is_parent
      ? '/kelas'
      : tokenPayload?.tenant_id
        ? hasTenantContext(tokenPayload.tenant_id)
          ? '/dashboard/tenant'
          : '/'
        : '/';
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return clearInvalidCookie(NextResponse.next());
}

export const config = {
  /*
   * Matcher configuration:
   * Optimized to exclude static files, Next.js internal routes (_next/static, _next/image),
   * favicon.ico, public assets with extensions (e.g. svg, png, jpg, jpeg, gif, webp), and API routes.
   */
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|api/|\\.well-known/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
