// Where marketing cookies may start without asking first.
// Visitors from these countries get the Meta pixel (and ManyChat) by default, with no banner;
// they can still turn it off from "Cookie Settings". Everyone else (EU, UK and unknown
// countries) keeps the opt-in banner. US ads are the reason: opt-out is the norm there,
// opt-in is required in the EU/UK.
export const OPT_OUT_COUNTRIES: ReadonlySet<string> = new Set(["US"]);

/** First-party cookie the middleware sets from Vercel's country header. Holds only a 2-letter code. */
export const GEO_COOKIE = "apl_cc";
export const GEO_COOKIE_MAX_AGE = 60 * 60 * 24; // re-checked daily, so a traveller isn't stuck with an old country

/** A 2-letter country code, or null for anything else. */
export function normalizeCountry(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const c = raw.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(c) ? c : null;
}

/**
 * The consent a visitor starts with before choosing anything.
 * "granted" only for opt-out countries, and never when the browser sends
 * Global Privacy Control (California treats GPC as an opt-out).
 */
export function defaultConsent(country: string | null, globalPrivacyControl: boolean): "granted" | "unset" {
  if (globalPrivacyControl) return "unset";
  return country && OPT_OUT_COUNTRIES.has(country) ? "granted" : "unset";
}

/** Reads the country cookie in the browser. */
export function readGeoCookie(): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${GEO_COOKIE}=([^;]*)`));
  return normalizeCountry(m ? decodeURIComponent(m[1]) : null);
}
