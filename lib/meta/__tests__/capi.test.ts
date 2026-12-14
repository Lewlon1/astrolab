import { afterEach, describe, expect, it, vi } from "vitest";
import { capiPayload, sendCapiEvent, sha256 } from "../capi";
import { sendLpConversions } from "@/lib/apply/booking";
import { parseLpBooking } from "@/lib/apply/cal";

const LEAD = "3f2b8a1c-1d2e-4f5a-9b6c-7d8e9f0a1b2c";
const event = {
  eventName: "Schedule" as const,
  eventId: `schedule_${LEAD}`,
  eventTime: 1_800_000_000,
  sourceUrl: "https://www.theastropsychelab.com/apply/us",
  email: "  Ana@Example.com ",
  fbp: "fb.1.1.123",
  fbc: null,
};

afterEach(() => vi.unstubAllEnvs());

describe("Meta Conversions API", () => {
  it("hashes the normalised email and sends no raw personal data", () => {
    const body = capiPayload(event);
    const d = body.data[0];
    expect(d.user_data).toEqual({
      em: [sha256("ana@example.com")],
      fbp: "fb.1.1.123",
    });
    expect(JSON.stringify(body)).not.toContain("example.com");
    expect(d).toMatchObject({
      event_name: "Schedule",
      event_id: `schedule_${LEAD}`,
      action_source: "website",
    });
    expect("test_event_code" in body).toBe(false);
    expect(capiPayload(event, "TEST123").test_event_code).toBe("TEST123");
  });

  it("hashes the external ID and sends IP and user agent as Meta requires", () => {
    const d = capiPayload({ ...event, externalId: LEAD, clientIp: "203.0.113.7", userAgent: "Mozilla/5.0 Test" }).data[0];
    expect(d.user_data).toMatchObject({
      external_id: [sha256(LEAD)],
      client_ip_address: "203.0.113.7",
      client_user_agent: "Mozilla/5.0 Test",
    });
  });

  it("prefers META_PIXEL_ID over NEXT_PUBLIC_META_PIXEL_ID", async () => {
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "tok");
    vi.stubEnv("META_PIXEL_ID", "999");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123");
    const ok = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    await sendCapiEvent(event, ok as unknown as typeof fetch);
    expect(ok.mock.calls[0][0]).toMatch(/\/999\/events$/);
  });

  it("does nothing without a token or pixel ID", async () => {
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "");
    const f = vi.fn();
    expect(await sendCapiEvent(event, f as unknown as typeof fetch)).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });

  it("posts to the pixel's events endpoint and never throws", async () => {
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "tok");
    vi.stubEnv("META_PIXEL_ID", "");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123");
    const ok = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    expect(await sendCapiEvent(event, ok as unknown as typeof fetch)).toBe(true);
    expect(ok.mock.calls[0][0]).toMatch(/graph\.facebook\.com\/v\d+\.0\/123\/events$/);
    expect(ok.mock.calls[0][1].headers.Authorization).toBe("Bearer tok");
    const boom = vi.fn().mockRejectedValue(new Error("network"));
    expect(await sendCapiEvent(event, boom as unknown as typeof fetch)).toBe(false);
  });
});

describe("server-side Lead and Schedule for /apply bookings", () => {
  const body = (metadata: Record<string, string>) => ({
    triggerEvent: "BOOKING_CREATED",
    payload: {
      uid: "cal_1",
      attendees: [{ email: "ana@example.com", name: "Ana" }],
      metadata: {
        lead_id: LEAD,
        lp_variant: "a",
        concept: "default",
        market: "us",
        ...metadata,
      },
    },
  });

  it("sends Lead and Schedule with the browser's event IDs and full match data when the visitor had consent", async () => {
    const b = parseLpBooking(
      body({ ad_ok: "1", fbp: "fb.1.1.123", fbc: "fb.1.2.abc", client_ip: "203.0.113.7", client_ua: "Mozilla/5.0 Test" }),
    )!;
    expect(b).toMatchObject({
      adOk: true,
      fbp: "fb.1.1.123",
      fbc: "fb.1.2.abc",
      email: "ana@example.com",
      clientIp: "203.0.113.7",
      userAgent: "Mozilla/5.0 Test",
    });
    const send = vi.fn().mockResolvedValue(true);
    expect(await sendLpConversions(b, send)).toEqual({ lead: true, schedule: true });
    const shared = {
      email: "ana@example.com",
      externalId: LEAD,
      clientIp: "203.0.113.7",
      userAgent: "Mozilla/5.0 Test",
      fbp: "fb.1.1.123",
      fbc: "fb.1.2.abc",
      sourceUrl: "https://www.theastropsychelab.com/apply/us",
    };
    expect(send.mock.calls.map((c) => c[0])).toEqual([
      expect.objectContaining({ ...shared, eventName: "Lead", eventId: `lead_${LEAD}`, customData: { content_name: "q1_lab_discovery_call", market: "us" } }),
      expect.objectContaining({ ...shared, eventName: "Schedule", eventId: `schedule_${LEAD}` }),
    ]);
  });

  it("sends nothing without consent", async () => {
    const b = parseLpBooking(body({}))!;
    expect(b.adOk).toBe(false);
    const send = vi.fn();
    expect(await sendLpConversions(b, send)).toEqual({ lead: false, schedule: false });
    expect(send).not.toHaveBeenCalled();
  });
});
