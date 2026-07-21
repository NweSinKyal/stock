import { NextResponse } from "next/server";
import { getSessionCookies } from "./lib/auth";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/" || pathname === "/login";

  const session = await getSessionCookies();
  const hasValidSession = session !== null;
  if (pathname === "/api/auth/login") {
    return NextResponse.next();
  }
  if (!isLoginPage && !hasValidSession) {
    const { pathname } = request.nextUrl;

    if (pathname.startsWith("/api")) {
      const response = NextResponse.json(
        { error: "Unauthorized access" },
        { status: 401 },
      );
      response.cookies.delete("auth-token");
      return response;
    }
    const loginUrl = new URL("/login", request.url);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete("auth-token");
    return response;
  }

  if (isLoginPage && hasValidSession) {
    return NextResponse.redirect(new URL("/stock/current", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/stock/:path*",
    "/categories/:path*",
    "/reports/:path*",
    "/change-password/:path*",
    "/users/:path*",
    "/api/:path*",
  ],
};
