// Server-only by convention. Meta Conversions API: sends an event from the server, so it
// counts even when the browser pixel is blocked (ad blockers, iOS). The browser sends the
// same event with the same event ID, and Meta keeps one of the two.
//
// Needs META_CAPI_ACCESS_TOKEN (Events Manager → the pixel → Settings → Conversions API →
// Generate access token) and META_PIXEL_ID (falls back to NEXT_PUBLIC_META_PIXEL_ID).
// Without a token and a pixel ID it does nothing.
// META_CAPI_TEST_EVENT_CODE, if set, sends events to Events Manager → Test Events only.
import { createHash } from "node:crypto";

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v23.0";

export type CapiEvent = {
  eventName: "Schedule" | "Lead";
  /** Same ID the browser pixel sends as `eventID`, so Meta counts the event once. */
  eventId: string;
  /** Seconds since epoch. */
  eventTime: number;
  sourceUrl: string;
  email?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  /** Our own ID for the person (the lead ID). Sent hashed. */
  externalId?: string | null;
  /** The visitor's IP address and browser user agent, from their own request. Sent as is, as Meta requires. */
  clientIp?: string | null;
  userAgent?: string | null;
  customData?: Record<string, string>;
};

export const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

/**
 * The request body Meta expects. Email and external ID are normalised and hashed. IP address
 * and user agent can't be hashed (Meta's rule) and are sent only when the visitor consented.
 */
export function capiPayload(e: CapiEvent, testCode?: string | null) {
  const email = e.email?.trim().toLowerCase();
  const userData: Record<string, unknown> = {};
  if (email) userData.em = [sha256(email)];
  if (e.fbp) userData.fbp = e.fbp;
  if (e.fbc) userData.fbc = e.fbc;
  const externalId = e.externalId?.trim().toLowerCase();
  if (externalId) userData.external_id = [sha256(externalId)];
  if (e.clientIp) userData.client_ip_address = e.clientIp;
  if (e.userAgent) userData.client_user_agent = e.userAgent;
  return {
    data: [
      {
        event_name: e.eventName,
        event_time: e.eventTime,
        event_id: e.eventId,
        action_source: "website",
        event_source_url: e.sourceUrl,
        user_data: userData,
        ...(e.customData ? { custom_data: e.customData } : {}),
      },
    ],
    ...(testCode ? { test_event_code: testCode } : {}),
  };
}

/** Sends one event. Never throws; returns whether Meta accepted it. */
export async function sendCapiEvent(e: CapiEvent, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  const pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!pixelId || !token) return false;
  try {
    const res = await fetchImpl(`https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(capiPayload(e, process.env.META_CAPI_TEST_EVENT_CODE)),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("[meta capi] rejected, status", res.status);
    return res.ok;
  } catch {
    console.error("[meta capi] request failed");
    return false;
  }
}
