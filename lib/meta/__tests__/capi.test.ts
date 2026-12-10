import { afterEach, describe, expect, it, vi } from "vitest";
import { capiPayload, sendCapiEvent, sha256 } from "../capi";
import { sendLpSchedule } from "@/lib/apply/booking";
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

  it("does nothing without a token or pixel ID", async () => {
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "");
    const f = vi.fn();
    expect(await sendCapiEvent(event, f as unknown as typeof fetch)).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });

  it("posts to the pixel's events endpoint and never throws", async () => {
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "tok");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123");
    const ok = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    expect(await sendCapiEvent(event, ok as unknown as typeof fetch)).toBe(true);
    expect(ok.mock.calls[0][0]).toMatch(/graph\.facebook\.com\/v\d+\.0\/123\/events$/);
    expect(ok.mock.calls[0][1].headers.Authorization).toBe("Bearer tok");
    const boom = vi.fn().mockRejectedValue(new Error("network"));
    expect(await sendCapiEvent(event, boom as unknown as typeof fetch)).toBe(false);
  });
});

describe("server-side Schedule for /apply bookings", () => {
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

  it("sends Schedule with the browser's event ID when the visitor had consent", async () => {
    const b = parseLpBooking(body({ ad_ok: "1", fbp: "fb.1.1.123", fbc: "fb.1.2.abc" }))!;
    expect(b).toMatchObject({
      adOk: true,
      fbp: "fb.1.1.123",
      fbc: "fb.1.2.abc",
      email: "ana@example.com",
    });
    const send = vi.fn().mockResolvedValue(true);
    expect(await sendLpSchedule(b, send)).toBe(true);
    expect(send.mock.calls[0][0]).toMatchObject({
      eventName: "Schedule",
      eventId: `schedule_${LEAD}`,
      email: "ana@example.com",
      fbp: "fb.1.1.123",
      fbc: "fb.1.2.abc",
      sourceUrl: "https://www.theastropsychelab.com/apply/us",
    });
  });

  it("sends nothing without consent", async () => {
    const b = parseLpBooking(body({}))!;
    expect(b.adOk).toBe(false);
    const send = vi.fn();
    expect(await sendLpSchedule(b, send)).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });
});
