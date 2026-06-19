// src/proxy.js
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

// Protected routes
const protectedRoutes = [
  '/stock',

  
];

// Auth routes (redirect to dashboard if already authenticated)
const authRoutes = [
  '/login',
  
];

export function proxy(request) {
  const token = request.cookies.get('auth-token')?.value;
  const { pathname } = request.nextUrl;
  
  // ဒီမှာ isProtectedRoute ကို ရှင်းရှင်းလင်းလင်း သတ်မှတ်ပါ
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  );
  
  // ဒီမှာ isAuthRoute ကို ရှင်းရှင်းလင်းလင်း သတ်မှတ်ပါ
  const isAuthRoute = authRoutes.some(route => 
    pathname.startsWith(route)
  );
  
  // Verify token if present
  let isValidToken = false;
  if (token) {
    const decoded = verifyToken(token);
    isValidToken = !!decoded;
  }
  
  // Redirect logic
  if (isProtectedRoute && !isValidToken) {
    // Redirect to login if not authenticated
    const url = new URL('/login', request.url);
    url.searchParams.set('from', pathname);
    return NextResponse.redirect(url);
  }
  
  if (isAuthRoute && isValidToken) {
    // Redirect to stock page if already authenticated
    return NextResponse.redirect(new URL('/stock', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/stock/:path*',
    '/dashboard/:path*', 
    '/profile/:path*',
    '/settings/:path*',
    '/login',
   
  ],
};