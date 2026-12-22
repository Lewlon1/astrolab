import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { hasBookedCall, recordLpBooking } from "../booking";

const SAM = "3f2b8a1c-1d2e-4f5a-9b6c-7d8e9f0a1b2c";
const ALEX = "0b6a7a52-2f42-4d5c-9a51-1d2a3b4c5d6e";

type Row = { lead_id: string; type: string; dedupe_key: string | null };

/** In-memory lead_events with the real table's unique dedupe_key; `readError` breaks lookups. */
function fakeAdmin({ readError = false } = {}) {
  const rows: Row[] = [];
  const admin = {
    from(table: string) {
      if (table === "bookings") return { update: () => ({ eq: async () => ({ error: null }) }) };
      return {
        insert: async (row: Row) => {
          if (row.dedupe_key && rows.some((r) => r.dedupe_key === row.dedupe_key)) return { error: { code: "23505" } };
          rows.push(row);
          return { error: null };
        },
        select: () => {
          const filters: [keyof Row, string][] = [];
          const q = {
            eq: (k: keyof Row, v: string) => (filters.push([k, v]), q),
            limit: async (n: number) =>
              readError
                ? { data: null, error: { code: "XX000" } }
                : { data: rows.filter((r) => filters.every(([k, v]) => r[k] === v)).slice(0, n), error: null },
          };
          return q;
        },
      };
    },
  };
  return { admin: admin as unknown as SupabaseClient, rows };
}

const cal = (uid: string, leadId = SAM, triggerEvent = "BOOKING_REQUESTED") => ({
  triggerEvent,
  payload: {
    uid,
    attendees: [{ email: "sam@example.com" }],
    metadata: { lead_id: leadId, lp_variant: "a", concept: "default", market: "us", ad_ok: "1" },
  },
});

const sent = (send: ReturnType<typeof vi.fn>) => send.mock.calls.map(([e]) => [e.eventName, e.eventId]);
const FIRST = [
  ["Lead", `lead_${SAM}`],
  ["Schedule", `schedule_${SAM}`],
];

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

describe("recordLpBooking: Meta counts people, not bookings", () => {
  it("sends Lead and Schedule for a first booking", async () => {
    const send = vi.fn().mockResolvedValue(true);
    await recordLpBooking(fakeAdmin().admin, cal("uid_1"), send);
    expect(sent(send)).toEqual(FIRST);
  });

  it("sends nothing more when the same person books again, but still records that booking", async () => {
    const { admin, rows } = fakeAdmin();
    const send = vi.fn().mockResolvedValue(true);
    await recordLpBooking(admin, cal("uid_1"), send);
    await recordLpBooking(admin, cal("uid_2"), send);
    expect(sent(send)).toEqual(FIRST);
    expect(rows.map((r) => r.dedupe_key)).toEqual(["lp_call_booked:uid_1", "lp_call_booked:uid_2"]);
  });

  it("sends once when Cal reports one booking as requested, then created", async () => {
    const { admin } = fakeAdmin();
    const send = vi.fn().mockResolvedValue(true);
    await recordLpBooking(admin, cal("uid_1"), send);
    await recordLpBooking(admin, cal("uid_1", SAM, "BOOKING_CREATED"), send);
    expect(sent(send)).toEqual(FIRST);
  });

  it("counts a different person", async () => {
    const { admin } = fakeAdmin();
    const send = vi.fn().mockResolvedValue(true);
    await recordLpBooking(admin, cal("uid_1"), send);
    await recordLpBooking(admin, cal("uid_2", ALEX), send);
    expect(send).toHaveBeenCalledTimes(4);
  });

  it("still sends when the earlier-booking lookup fails: a lost Lead is worse than a repeat", async () => {
    const send = vi.fn().mockResolvedValue(true);
    await recordLpBooking(fakeAdmin({ readError: true }).admin, cal("uid_1"), send);
    expect(sent(send)).toEqual(FIRST);
  });
});

describe("hasBookedCall", () => {
  it("ignores the lead's other events", async () => {
    const { admin, rows } = fakeAdmin();
    rows.push({ lead_id: SAM, type: "lp_application_submitted", dedupe_key: null });
    expect(await hasBookedCall(admin, SAM)).toBe(false);
    rows.push({ lead_id: SAM, type: "lp_call_booked", dedupe_key: "lp_call_booked:uid_1" });
    expect(await hasBookedCall(admin, SAM)).toBe(true);
  });
});
