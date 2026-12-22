import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { CONSENT_TEXT_VERSION } from "@/content/lab/privacy";
import { loadLeadDetails } from "../leadDetails";

type Row = Record<string, unknown>;

/** Read-only fake: applies eq / in / ilike and remembers the columns asked for. */
function fake(tables: Record<string, Row[]>, broken: string[] = []) {
  const selected: Record<string, string> = {};
  const from = (t: string) => {
    let rows = tables[t] ?? [];
    const result = () => (broken.includes(t) ? { data: null, error: { code: "42501" } } : { data: rows, error: null });
    const q: Record<string, unknown> = {
      select: (c: string) => ((selected[t] = `${selected[t] ?? ""} ${c}`), q),
      eq: (k: string, v: unknown) => ((rows = rows.filter((r) => r[k] === v)), q),
      in: (k: string, v: unknown[]) => ((rows = rows.filter((r) => v.includes(r[k]))), q),
      is: (k: string, v: unknown) => ((rows = rows.filter((r) => (r[k] ?? null) === v)), q),
      ilike: (k: string, v: string) => {
        const plain = v.replace(/\\([\\%_])/g, "$1").toLowerCase();
        rows = rows.filter((r) => String(r[k] ?? "").toLowerCase() === plain);
        return q;
      },
      order: () => q,
      limit: () => q,
      range: () => q,
      maybeSingle: async () => ({ ...result(), data: rows[0] ?? null }),
      then: (done: (v: unknown) => void) => done(result()),
    };
    return q;
  };
  return { db: { from } as unknown as SupabaseClient, selected };
}

const T = "2026-12-20T10:00:00Z";
const tables = {
  leads: [{ id: "L1", email: "sam_a@example.org", session_key: "s1" }],
  lead_events: [
    { id: "e1", lead_id: "L1", type: "lp_email_captured", occurred_at: T },
    { id: "e2", lead_id: "L2", type: "lp_email_captured", occurred_at: T },
  ],
  bookings: [
    { id: "b1", lead_id: "L1", attendee_email: "sam_a@example.org", start_time: T, cal_status: "accepted" },
    { id: "b2", lead_id: null, attendee_email: "Sam_A@example.org", start_time: T, cal_status: "pending" },
    { id: "b3", lead_id: null, attendee_email: "samxa@example.org", start_time: T, cal_status: "pending" },
  ],
  lab_profiles: [{ id: "p1", email: "sam_a@example.org", card_drawn: "The Star", created_at: T, deleted_at: null }],
  analytics_events: [
    { id: "a1", session_key: "s1", event_name: "lp_view", path: "/apply/us", props: {}, occurred_at: T },
    { id: "a2", session_key: "s2", event_name: "lp_view", path: "/apply/us", props: {}, occurred_at: T },
  ],
  analytics_sessions: [{ session_key: "s1", device: "mobile", country: "US", is_bot: false }],
};

describe("loadLeadDetails", () => {
  it("gathers this person's visit, history, bookings (by lead or email, once each) and Lab card", async () => {
    const d = await loadLeadDetails(fake(tables).db, "L1");
    expect(d?.visit).toMatchObject({ sessionKey: "s1", device: "mobile", country: "US" });
    expect(d?.history.map((h) => h.type)).toEqual(["lp_email_captured"]);
    expect(d?.bookings.map((b) => b.id).sort()).toEqual(["b1", "b2"]);
    expect(d?.lab).toMatchObject({ card_drawn: "The Star" });
    expect(d?.missing).toEqual([]);
  });

  const withConsent = (consent_text_version: string) =>
    fake({
      ...tables,
      lab_profiles: [{ ...tables.lab_profiles[0], consent_text_version, birth_date: "1990-06-01", birth_time: "08:30:00", birth_place_text: "Nowhere", positions: null }],
      lab_reading_feedback: [{ lab_profile_id: "p1", vote: 1 }],
    });

  it("shows Lab birth details to people who agreed to personal follow-up", async () => {
    const d = await loadLeadDetails(withConsent(CONSENT_TEXT_VERSION).db, "L1");
    expect(d?.lab).toMatchObject({ card_drawn: "The Star", vote: 1, birth: { date: "1990-06-01", time: "08:30:00", place: "Nowhere" } });
  });

  it("never reads the birth details of someone who agreed to the earlier wording", async () => {
    const f = withConsent("2026-10-25.v1");
    const d = await loadLeadDetails(f.db, "L1");
    expect(d?.lab).toMatchObject({ card_drawn: "The Star", birth: null });
    expect(f.selected.lab_profiles).not.toMatch(/birth|lat|lon|positions|\*/);
  });

  it("still shows the Lab card when the reading votes can't be read", async () => {
    const f = fake({ ...tables, lab_profiles: [{ ...tables.lab_profiles[0], consent_text_version: "2026-10-25.v1" }] }, ["lab_reading_feedback"]);
    const d = await loadLeadDetails(f.db, "L1");
    expect(d?.lab).toMatchObject({ card_drawn: "The Star", vote: null });
  });

  it("says which part couldn't be read, and still shows the rest", async () => {
    const d = await loadLeadDetails(fake(tables, ["bookings"]).db, "L1");
    expect(d?.missing).toEqual(["bookings"]);
    expect(d?.history).toHaveLength(1);
  });

  it("is null for an unknown lead", async () => {
    expect(await loadLeadDetails(fake(tables).db, "nope")).toBeNull();
  });
});
