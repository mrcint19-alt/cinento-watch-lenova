/*
File: middleware.ts
Version: v1.4 FINAL
*/

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAdmin = request.cookies.get("cinento_admin")?.value === "true";

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  if (pathname === "/admin/logout") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin") && !isAdmin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};