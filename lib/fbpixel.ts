export const FB_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/**
 * The only hosts allowed to load the pixel. Vercel preview deployments and localhost
 * load nothing, so test traffic never reaches the live dataset.
 */
export const PIXEL_HOSTS: ReadonlySet<string> = new Set(["theastropsychelab.com", "www.theastropsychelab.com"]);

export const pixelHostAllowed = (hostname: string | null | undefined): boolean =>
  Boolean(hostname) && PIXEL_HOSTS.has(hostname!.toLowerCase());

const ready = () =>
  typeof window !== "undefined" && pixelHostAllowed(window.location.hostname) && typeof window.fbq === "function";

export const pageview = () => {
  if (ready()) window.fbq!("track", "PageView");
};

export const track = (event: string, params?: Record<string, unknown>) => {
  if (ready()) window.fbq!("track", event, params);
};

/**
 * Advanced Matching: re-init with the visitor's email. The pixel normalises and SHA-256
 * hashes it in the browser (the raw email never leaves it), which helps Meta attribute the
 * event. Does not re-fire PageView.
 */
function matchEmail(email?: string) {
  const normalized = email?.trim().toLowerCase();
  if (FB_PIXEL_ID && normalized) window.fbq!("init", FB_PIXEL_ID, { em: normalized });
}

/** Where an email was given. Each sends CompleteRegistration, never Lead. */
export type RegistrationSource = "lp_email" | "newsletter" | "lab_draw";

/**
 * An email given: /apply step 2, a newsletter form or the Lab Draw gate.
 * CompleteRegistration, not Lead: Lead is kept for booked discovery calls only, so the
 * Lead count in Ads Manager equals booked calls. No-ops before consent.
 */
export const trackRegistration = (email: string | undefined, source: RegistrationSource) => {
  if (!ready()) return;
  matchEmail(email);
  window.fbq!("track", "CompleteRegistration", { content_name: source });
};

/** Shared browser/server event ID for a booked /apply call. */
export const scheduleEventId = (leadId: string) => `schedule_${leadId}`;
/** Shared browser/server event ID for the Lead a booked call sends. */
export const leadEventId = (leadId: string) => `lead_${leadId}`;

const firedThisPage = new Set<string>();

function sessionStore(): Pick<Storage, "getItem" | "setItem"> | null {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

/**
 * Runs `fn` once per browser tab session for `key`, so a re-render, a retried callback or
 * going back and forward can't send the same conversion twice. Returns whether it ran.
 */
export function onceInSession(key: string, fn: () => void, store = sessionStore()): boolean {
  if (firedThisPage.has(key)) return false;
  try {
    if (store?.getItem(key)) {
      firedThisPage.add(key);
      return false;
    }
  } catch {
    // storage blocked: the in-page guard still applies
  }
  firedThisPage.add(key);
  try {
    store?.setItem(key, "1");
  } catch {
    // noop
  }
  fn();
  return true;
}

/**
 * A discovery call booked on /apply (Cal embed `bookingSuccessful`, which fires as soon as the
 * visitor books, before Gabriela confirms when the Cal event needs confirmation). Sends Lead (the
 * ad set's conversion) and Schedule, each once per lead; the caller skips anyone who has booked
 * before. Both event IDs match the server's Conversions API events (lib/apply/booking.ts), so
 * Meta counts each once when both arrive. No-ops before consent.
 */
export const trackBookedCall = ({ leadId, market, email }: { leadId: string; market: string; email?: string }) => {
  if (!ready()) return;
  matchEmail(email);
  onceInSession(`apl.meta.lead.${leadId}`, () =>
    window.fbq!("track", "Lead", { content_name: "q1_lab_discovery_call", market }, { eventID: leadEventId(leadId) }),
  );
  onceInSession(`apl.meta.schedule.${leadId}`, () =>
    window.fbq!("track", "Schedule", { content_name: "lp_r1_call" }, { eventID: scheduleEventId(leadId) }),
  );
};

const readCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
};

/**
 * Cal booking metadata that lets the Cal webhook send Schedule to Meta from the server:
 * the consent flag (the server sends nothing without it) and Meta's browser and click IDs,
 * which help Meta match the booking to the ad. Empty without marketing consent, and on any
 * host that isn't production.
 */
export function adMatchParams(marketingAllowed: boolean): Record<string, string> {
  // Off a production host (preview deployment, localhost) the server must not send to Meta either.
  if (!marketingAllowed || typeof window === "undefined" || !pixelHostAllowed(window.location.hostname)) return {};
  const out: Record<string, string> = { "metadata[ad_ok]": "1" };
  const fbp = readCookie("_fbp");
  if (fbp) out["metadata[fbp]"] = fbp;
  let fbc = readCookie("_fbc");
  if (!fbc && typeof window !== "undefined") {
    // The pixel sets _fbc from ?fbclid=, but only once it has loaded; build it the same way if it hasn't.
    const fbclid = new URLSearchParams(window.location.search).get("fbclid");
    if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
  }
  if (fbc) out["metadata[fbc]"] = fbc;
  return out;
}
