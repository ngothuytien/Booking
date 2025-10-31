import { NextRequest, NextResponse } from "next/server";
import authMiddleware, { publicPages } from "src/middlewares/authMiddleware";
import corsMiddleware from "src/middlewares/corsMiddleware";
import intlMiddleware, { locales } from "src/middlewares/intlMiddleware";

export default function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api")) {
    return corsMiddleware(req);
  }

  const publicPathnameRegex = RegExp(
    `^(/(${locales.join("|")}))?(${publicPages.join("|")})?$`,
    "i"
  );
  const isPublicPage = publicPathnameRegex.test(req.nextUrl.pathname);

  if (isPublicPage) {
    return intlMiddleware(req);
  } else {
    if (req.nextUrl.pathname === "/") {
      const url = req.nextUrl.clone();
      url.pathname = "/appointment";
      return NextResponse.redirect(url);
    }

    return (authMiddleware as any)(req);
  }
}

export const config = {
  // Skip all paths that should not be internationalized
  matcher: ["/((?!_next|.*\\..*).*)"],
};
