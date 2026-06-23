import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/" || pathname === "/login";
  const isProtectedRoute =
    pathname.startsWith("/stock") ||
    pathname.startsWith("/stock/current") ||
    pathname.startsWith("/categories") ||
    pathname.startsWith("/purchases") ||
    pathname.startsWith("/compare") ||
    pathname.startsWith("/users") ||
    pathname.startsWith("/password");

  const sessionToken = request.cookies.get("auth-token")?.value;

  let hasValidSession = false;

  if (sessionToken) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      jwt.verify(sessionToken, secret);
      hasValidSession = true;
    } catch (error) {
      hasValidSession = false;
    }
  }

  if (isProtectedRoute && !hasValidSession) {
    const loginUrl = new URL("/login", request.url);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete("user_session");
    return response;
  }
  if (isLoginPage && hasValidSession) {
    return NextResponse.redirect(new URL("/stock", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/home/:path*", "/login", "/stock"],
};
