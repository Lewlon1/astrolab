import { describe, expect, it } from "vitest";
import { buildEngineInput, type Supa } from "../dailyActions";

/** Enough of the client for buildEngineInput. lead_events returns at most 1,000 rows, as Supabase does. */
function client(events: { id: number; lead_id: string; type: string }[], eventsError: { code: string } | null = null) {
  const from = (table: string) => {
    let rows: unknown[] = table === "leads" ? [{ id: "a", email: "a@mail.test", status: "new", created_at: "2026-12-01" }] : table === "lead_events" ? events : [];
    const q = {
      select: () => q, eq: () => q, in: () => q, order: () => q, returns: () => q,
      range: (a: number, b: number) => ((rows = rows.slice(a, b + 1)), q),
      then: (done: (v: unknown) => void) =>
        done(table === "lead_events" && eventsError ? { data: null, error: eventsError } : { data: rows.slice(0, 1000), error: null }),
    };
    return q;
  };
  return { from } as unknown as Supa;
}

describe("buildEngineInput", () => {
  it("reads every lead event, past Supabase's 1,000-row limit", async () => {
    const events = Array.from({ length: 2300 }, (_, id) => ({ id, lead_id: "a", type: id === 2299 ? "lp_call_booked" : "opened" }));
    const input = await buildEngineInput(client(events), "2026-12-24");
    expect(input.scoredLeads[0].events).toHaveLength(2300);
    expect(input.scoredLeads[0].events.at(-1)?.type).toBe("lp_call_booked");
  });

  it("fails when events can't be read, rather than chasing people who have booked", async () => {
    await expect(buildEngineInput(client([], { code: "42501" }), "2026-12-24")).rejects.toThrow("42501");
  });
});
