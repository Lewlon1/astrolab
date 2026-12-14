// Server-only by convention. Called from the Cal webhook after the normal booking sync.
// Additive: only acts on bookings whose metadata came from /apply. Never throws.
import type { SupabaseClient } from "@supabase/supabase-js";
import { EXPERIMENT_ID } from "@/lib/experiments";
import { leadEventId, scheduleEventId } from "@/lib/fbpixel";
import { sendCapiEvent } from "@/lib/meta/capi";
import { parseLpBooking, type LpBooking } from "./cal";
import { recordLpEvent } from "./events";

const SITE = "https://www.theastropsychelab.com";

/**
 * Meta Lead and Schedule from the server (Conversions API) for a booked discovery call, only
 * when the visitor had marketing consent on a production host at booking time. Same event IDs
 * as the browser pixel (lib/fbpixel.ts trackBookedCall), so Meta counts each event once.
 * Match data: hashed email and lead ID, plus fbp/fbc and the visitor's IP and user agent,
 * which /api/apply captured from their own request.
 */
export async function sendLpConversions(
  b: LpBooking,
  send: typeof sendCapiEvent = sendCapiEvent,
): Promise<{ lead: boolean; schedule: boolean }> {
  if (!b.adOk) return { lead: false, schedule: false };
  const base = {
    eventTime: Math.floor(Date.now() / 1000),
    sourceUrl: `${SITE}/apply/${b.market}`,
    email: b.email,
    externalId: b.leadId,
    clientIp: b.clientIp,
    userAgent: b.userAgent,
    fbp: b.fbp,
    fbc: b.fbc,
  };
  const [lead, schedule] = await Promise.all([
    send({ ...base, eventName: "Lead", eventId: leadEventId(b.leadId), customData: { content_name: "q1_lab_discovery_call", market: b.market } }),
    send({ ...base, eventName: "Schedule", eventId: scheduleEventId(b.leadId), customData: { content_name: "lp_r1_call" } }),
  ]);
  return { lead, schedule };
}

export async function recordLpBooking(admin: SupabaseClient, body: unknown): Promise<void> {
  try {
    const b = parseLpBooking(body);
    if (!b) return;
    const recorded = await recordLpEvent(admin, {
      leadId: b.leadId,
      type: "lp_call_booked",
      // qa isn't carried through Cal; the readout takes it from the lead's earlier events.
      ctx: { lp_variant: b.lp_variant, concept: b.concept, market: b.market, qa: false, utm: b.utm },
      extra: { cal_uid: b.uid },
      dedupeKey: `lp_call_booked:${b.uid}`,
    });
    const up = await admin
      .from("bookings")
      .update({ lead_id: b.leadId, lp_variant: b.lp_variant, experiment_id: EXPERIMENT_ID, concept: b.concept, market: b.market })
      .eq("cal_uid", b.uid);
    if (up.error) console.error("[apply] booking attribution failed, code", up.error.code);
    // Once per booking: Cal sends BOOKING_REQUESTED and later BOOKING_CREATED (or retries) for
    // the same uid, and the dedupe key above catches the repeats.
    if (recorded !== "duplicate") await sendLpConversions(b);
  } catch {
    console.error("[apply] recordLpBooking failed: unexpected error");
  }
}
