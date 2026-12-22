import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ booked: false }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({}) }));
vi.mock("@/lib/apply/mailerlite", () => ({ moveToComplete: async () => true }));
vi.mock("@/lib/apply/events", async (orig) => ({
  ...(await orig<typeof import("../events")>()),
  saveApplication: async () => true,
  recordLpEvent: async () => "new",
}));
vi.mock("@/lib/apply/booking", () => ({ hasBookedCall: async () => state.booked }));

import { POST } from "@/app/api/apply/route";

const submit = async () => {
  const res = await POST(
    new Request("http://localhost/api/apply", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        leadId: "3f2b8a1c-1d2e-4f5a-9b6c-7d8e9f0a1b2c",
        email: "sam@example.com",
        market: "us",
        answers: {
          fit: "results_gap",
          budget: "yes",
          want_by_april: "x",
          keeps_repeating: "y",
          birth_date: "1990-06-01",
          birth_place: "Austin",
        },
      }),
    }),
  );
  return { status: res.status, body: await res.json() };
};

describe("POST /api/apply tells the browser whether a booking counts", () => {
  beforeEach(() => void (state.booked = false));

  it("counts someone who hasn't booked", async () => {
    expect(await submit()).toMatchObject({ status: 200, body: { ok: true, countBooking: true } });
  });

  it("doesn't count someone who already has, and still gives them the calendar", async () => {
    state.booked = true;
    const r = await submit();
    expect(r).toMatchObject({ status: 200, body: { ok: true, countBooking: false } });
    expect(r.body.cal.link).toBeTruthy();
  });
});
