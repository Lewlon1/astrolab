export const FB_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const ready = () =>
  typeof window !== "undefined" && typeof window.fbq === "function";

export const pageview = () => {
  if (ready()) window.fbq!("track", "PageView");
};

export const track = (event: string, params?: Record<string, unknown>) => {
  if (ready()) window.fbq!("track", event, params);
};

/**
 * Fire the Lead conversion with Advanced Matching.
 *
 * Passing the visitor's email lets the Pixel normalise + SHA-256 hash it
 * (client-side — the raw email never leaves the browser) and attach it to the
 * event. The Conversions API Gateway then forwards that hashed email server-side,
 * which raises Event Match Quality and helps Meta attribute the conversion even
 * when cookies/iOS block the browser pixel.
 *
 * No-ops safely if fbq hasn't loaded (i.e. before cookie consent).
 */
export const trackLead = (email?: string, contentName = "newsletter_signup") => {
  if (!ready()) return;
  const normalized = email?.trim().toLowerCase();
  if (FB_PIXEL_ID && normalized) {
    // Re-init augments the pixel with Advanced Matching data; the library hashes
    // `em` before it is sent. Does not re-fire PageView.
    window.fbq!("init", FB_PIXEL_ID, { em: normalized });
  }
  window.fbq!("track", "Lead", { content_name: contentName });
};

/**
 * A booked call (Cal embed `bookingSuccessful`). No-ops before consent, like everything here.
 * `eventId` matches the server's Conversions API event (see scheduleEventId), so Meta
 * counts the booking once when both arrive.
 */
export const trackSchedule = (params?: Record<string, unknown>, eventId?: string) => {
  if (ready()) window.fbq!("track", "Schedule", params, eventId ? { eventID: eventId } : undefined);
};

/** Shared browser/server event ID for a booked /apply call. */
export const scheduleEventId = (leadId: string) => `schedule_${leadId}`;

const readCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
};

/**
 * Cal booking metadata that lets the Cal webhook send Schedule to Meta from the server:
 * the consent flag (the server sends nothing without it) and Meta's browser and click IDs,
 * which help Meta match the booking to the ad. Empty without marketing consent.
 */
export function adMatchParams(marketingAllowed: boolean): Record<string, string> {
  if (!marketingAllowed) return {};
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
