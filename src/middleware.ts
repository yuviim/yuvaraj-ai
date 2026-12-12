import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE,
  adminSessionToken,
  isValidAdminCookie,
  safeEqual,
} from "@/lib/adminAuth";

// Everything under /admin and /api needs the admin password, with one exception
// below. Public pages read the database directly through Prisma, not via /api.
export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};

// The only API call a public page makes: /videos lists published videos.
function isPublicApiRead(req: NextRequest): boolean {
  const { pathname, searchParams } = req.nextUrl;
  return (
    req.method === "GET" &&
    pathname === "/api/content" &&
    searchParams.get("status") === "PUBLISHED"
  );
}

function bearerOk(req: NextRequest, token: string): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (password && safeEqual(token, password)) return true;
  // The cron secret only opens the feed sync endpoint, nothing else.
  const cronSecret = process.env.CRON_SECRET;
  return (
    !!cronSecret &&
    req.nextUrl.pathname === "/api/signals/sync" &&
    safeEqual(token, cronSecret)
  );
}

function basicAuthPassword(header: string): string | null {
  try {
    const decoded = atob(header.slice("Basic ".length));
    const colon = decoded.indexOf(":");
    return colon === -1 ? null : decoded.slice(colon + 1);
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  if (isPublicApiRead(req)) return NextResponse.next();

  // 1. Already signed in: the session cookie set at step 3.
  if (await isValidAdminCookie(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.next();
  }

  const header = req.headers.get("authorization") || "";

  // 2. Bearer token: the Radar admin page, the sync routes and the Vercel cron.
  if (header.startsWith("Bearer ") && bearerOk(req, header.slice("Bearer ".length))) {
    return NextResponse.next();
  }

  // 3. Browser login prompt (HTTP Basic). On success, set a session cookie so
  //    Content Studio's own fetch() calls to /api are authorised with no
  //    client-side changes. Any username works; only the password is checked.
  const password = process.env.ADMIN_PASSWORD;
  if (header.startsWith("Basic ") && password) {
    const supplied = basicAuthPassword(header);
    if (supplied !== null && safeEqual(supplied, password)) {
      const res = NextResponse.next();
      const token = await adminSessionToken();
      if (token) {
        res.cookies.set(ADMIN_COOKIE, token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict", // also blocks cross-site form posts to /api
          path: "/",
          maxAge: ADMIN_COOKIE_MAX_AGE,
        });
      }
      return res;
    }
  }

  // Fail closed. Pages get the browser's login prompt; API calls get JSON.
  if (req.nextUrl.pathname.startsWith("/admin")) {
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="yuvarajai admin", charset="UTF-8"' },
    });
  }
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
