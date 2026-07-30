import { NextRequest, NextResponse } from 'next/server';

const NO_CACHE_PATHS = [
  '/api/auth',
  '/api/users',
  '/api/ai',
  '/api/cart',
  '/api/orders',
  '/api/wishlist',
  '/api/reviews',
];

export function proxy(request: NextRequest) {
  const response = NextResponse.next();

  if (NO_CACHE_PATHS.some((p) => request.nextUrl.pathname.startsWith(p))) {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
  }

  return response;
}

export const config = {
  matcher: '/api/:path*',
};
