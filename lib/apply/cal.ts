// Cal.com 20-minute call for /apply: embed config with metadata, and webhook parsing.
// Cal turns `metadata[key]` booking-page params into booking metadata, which comes
// back on the webhook payload as `payload.metadata`.
import { CAL_USERNAME } from "@/lib/booking";
import { EXPERIMENT_ID, isVariant, type Variant } from "@/lib/experiments";
import { resolveConcept, type ConceptKey } from "@/content/apply/concepts";
import { isMarket, type Market } from "@/content/apply/offer";
import { UTM_KEYS, type Utm } from "./validate";

// The 20-minute discovery call (cal.com/theastropsychelab/discovery-call). NEXT_PUBLIC_APPLY_CAL_LINK
// overrides it, e.g. to test against another event.
export const APPLY_CAL_LINK = process.env.NEXT_PUBLIC_APPLY_CAL_LINK || `${CAL_USERNAME}/discovery-call`;

export type CalPrefill = {
  leadId: string;
  name: string | null;
  email: string;
  lp_variant: Variant;
  concept: ConceptKey;
  market: Market;
  utm: Utm;
};

/** Booking-page params: prefill + metadata. Empty values are dropped. */
export function calParams(p: CalPrefill): Record<string, string> {
  const out: Record<string, string> = {
    email: p.email,
    "metadata[lead_id]": p.leadId,
    "metadata[lp_variant]": p.lp_variant,
    "metadata[experiment_id]": EXPERIMENT_ID,
    "metadata[concept]": p.concept,
    "metadata[market]": p.market,
  };
  if (p.name) out.name = p.name;
  for (const k of UTM_KEYS) {
    const v = p.utm[k];
    if (v) out[`metadata[${k}]`] = v;
  }
  return out;
}

/** Plain booking URL (fallback link when the embed can't open). */
export function calUrl(p: CalPrefill): string {
  const u = new URL(`https://cal.com/${APPLY_CAL_LINK}`);
  for (const [k, v] of Object.entries(calParams(p))) u.searchParams.set(k, v);
  return u.toString();
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOOKED_TRIGGERS = new Set(["BOOKING_CREATED", "BOOKING_REQUESTED"]);

export type LpBooking = {
  uid: string;
  leadId: string;
  lp_variant: Variant;
  concept: ConceptKey;
  market: Market;
  utm: Utm;
  /** Meta: the visitor had marketing consent when booking (metadata[ad_ok]). */
  adOk: boolean;
  fbp: string | null;
  fbc: string | null;
  /** The attendee's email, for the hashed Conversions API match. */
  email: string | null;
};

/** A Cal webhook body for a new /apply booking, or null for anything else. */
export function parseLpBooking(body: unknown): LpBooking | null {
  if (!body || typeof body !== "object") return null;
  const { triggerEvent, payload } = body as { triggerEvent?: unknown; payload?: Record<string, unknown> };
  if (typeof triggerEvent !== "string" || !BOOKED_TRIGGERS.has(triggerEvent)) return null;
  if (!payload || typeof payload !== "object") return null;
  const uid = typeof payload.uid === "string" ? payload.uid : null;
  const m = payload.metadata && typeof payload.metadata === "object" ? (payload.metadata as Record<string, unknown>) : null;
  if (!uid || !m) return null;
  const leadId = typeof m.lead_id === "string" && UUID_RE.test(m.lead_id) ? m.lead_id : null;
  if (!leadId || !isVariant(m.lp_variant) || !isMarket(m.market)) return null;
  const s = (v: unknown) => (typeof v === "string" && v ? v.slice(0, 300) : null);
  const attendees = Array.isArray(payload.attendees) ? (payload.attendees as Array<Record<string, unknown>>) : [];
  const email = attendees[0] && typeof attendees[0].email === "string" ? attendees[0].email : null;
  return {
    uid,
    leadId,
    lp_variant: m.lp_variant,
    concept: resolveConcept(m.concept),
    market: m.market,
    utm: {
      utm_source: s(m.utm_source),
      utm_medium: s(m.utm_medium),
      utm_campaign: s(m.utm_campaign),
      utm_content: s(m.utm_content),
      utm_term: s(m.utm_term),
    },
    adOk: m.ad_ok === "1",
    fbp: s(m.fbp),
    fbc: s(m.fbc),
    email,
  };
}
