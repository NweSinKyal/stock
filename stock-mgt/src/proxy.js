import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

const protectedRoutes = ["/home"];

// Auth routes
const authRoutes = ["/login"];

export function proxy(request) {
  const token = request.cookies.get("auth-token")?.value;
  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route),
  );

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  let isValidToken = false;
  if (token) {
    const decoded = verifyToken(token);
    isValidToken = !!decoded;
  }

  if (isProtectedRoute && !isValidToken) {
    const url = new URL("/login", request.url);
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && isValidToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/home/:path*", "/login"],
};
