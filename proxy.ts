import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "./lib/session";

const PROTECTED_ROUTES = ["/dashboard"];
const PUBLIC_ROUTES = ["/login"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const isProtected = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route),
  );
  const isPublic = PUBLIC_ROUTES.some((route) => pathname.startsWith(route));

  const token = request.cookies.get("rill_session")?.value;
  const session = token ? await verifySession(token) : null;

  // Unauthenticated user trying to access dashboard gets redirected to login
  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);

    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isPublic && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/login"],
};
