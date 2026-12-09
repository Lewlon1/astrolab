import { updateSession } from "@/lib/supabase/middleware";
import { NextResponse, type NextRequest } from "next/server";
import {
  COOKIE_MAX_AGE,
  QA_COOKIE,
  QA_HEADER,
  VARIANT_COOKIE,
  VARIANT_HEADER,
  assignVariant,
} from "@/lib/experiments";
import { GEO_COOKIE, GEO_COOKIE_MAX_AGE, normalizeCountry } from "@/lib/consent/region";

/** /apply/*: assign the landing-page variant. No auth here, so no Supabase session refresh. */
function applyVariant(request: NextRequest): NextResponse {
  const a = assignVariant({
    cookie: request.cookies.get(VARIANT_COOKIE)?.value,
    qaCookie: request.cookies.get(QA_COOKIE)?.value,
    override: request.nextUrl.searchParams.get("v"),
    // Acquisition Bible v3: page A only until the January retro. The 50/50 test runs only with LP_SPLIT=on.
    splitOff: process.env.LP_SPLIT !== "on",
  });

  const headers = new Headers(request.headers);
  headers.set(VARIANT_HEADER, a.variant);
  headers.set(QA_HEADER, a.qa ? "1" : "0");
  const res = NextResponse.next({ request: { headers } });

  const opts = { maxAge: COOKIE_MAX_AGE, path: "/", sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" };
  if (a.setVariantCookie) res.cookies.set(VARIANT_COOKIE, a.setVariantCookie, opts);
  if (a.setQaCookie) res.cookies.set(QA_COOKIE, "1", opts);
  return res;
}

/**
 * Stores the visitor's country (from Vercel's geo header) in a first-party cookie, so the
 * consent banner can tell US visitors (pixel on by default) from everyone else.
 * Outside production, `?geo=US` (or any 2-letter code) stands in for the header, for testing.
 */
function setGeoCookie(request: NextRequest, res: NextResponse): NextResponse {
  const devOverride = process.env.NODE_ENV !== "production" ? request.nextUrl.searchParams.get("geo") : null;
  const country = normalizeCountry(devOverride ?? request.headers.get("x-vercel-ip-country"));
  if (!country || request.cookies.get(GEO_COOKIE)?.value === country) return res;
  res.cookies.set(GEO_COOKIE, country, {
    maxAge: GEO_COOKIE_MAX_AGE,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/apply/")) return setGeoCookie(request, applyVariant(request));
  return setGeoCookie(request, await updateSession(request));
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|webm|vtt)$).*)",
  ],
};
