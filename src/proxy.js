// FILE: src/proxy.js
// The root layout renders the SEO footer, which is per-page content, but a
// layout never receives the pathname. Pass it down as a request header.
import { NextResponse } from "next/server";

export function proxy(request) {
  const headers = new Headers(request.headers);
  headers.set("x-pathname", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images|fonts|uploads|robots.txt|sitemap.xml).*)"],
};
