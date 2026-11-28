import { NextResponse, type NextRequest } from "next/server";

/**
 * English lives at "/", Chinese at "/zh".
 * Internally every page is under /[lang], so "/about" is rewritten to "/en/about".
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/zh" || pathname.startsWith("/zh/")) return NextResponse.next();

  // Keep one public URL for English pages
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  // Remember a visitor who chose Chinese last time
  if (req.cookies.get("lang")?.value === "zh" && req.headers.get("sec-fetch-dest") === "document") {
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/" ? "/zh" : `/zh${pathname}`;
    return NextResponse.redirect(url);
  }

  const url = req.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next|api|admin|images|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
