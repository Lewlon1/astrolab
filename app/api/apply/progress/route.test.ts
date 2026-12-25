import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const LEAD = "3f2b8a1c-1d2e-4f5a-9b6c-7d8e9f0a1b2c";
const EMAIL = "secret.person@example.com";
const TEXT = "I want to leave my marriage";

type Lead = { id: string; email: string; application: Record<string, string> | null; application_submitted_at: string | null };
const db = vi.hoisted(() => ({ lead: null as unknown }));

/** One-row leads table that applies the real filters. */
function leads() {
  const filters: ((l: Lead) => boolean)[] = [];
  let patch: Partial<Lead> | null = null;
  const match = () => {
    const l = db.lead as Lead | null;
    return l && filters.every((f) => f(l)) ? l : null;
  };
  const q = {
    select: () => q,
    update: (p: Partial<Lead>) => ((patch = p), q),
    eq: (k: keyof Lead, v: unknown) => (filters.push((l) => l[k] === v), q),
    is: (k: keyof Lead, v: unknown) => (filters.push((l) => l[k] === v), q),
    maybeSingle: async () => ({ data: match(), error: null }),
    then: (done: (v: unknown) => void) => {
      const l = match();
      if (l && patch) Object.assign(l, patch);
      done({ error: null });
    },
  };
  return q;
}
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from: leads }) }));

import { POST } from "./route";

const send = (body: unknown) =>
  POST(new Request("http://x/api/apply/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
const lead = () => db.lead as Lead;

describe("/api/apply/progress", () => {
  const logs: unknown[][] = [];
  beforeEach(() => {
    db.lead = { id: LEAD, email: EMAIL, application: null, application_submitted_at: null };
    logs.length = 0;
    vi.spyOn(console, "error").mockImplementation((...a) => void logs.push(a));
  });
  afterEach(() => vi.restoreAllMocks());

  it("saves the answers so far without marking the application as submitted", async () => {
    const res = await send({ leadId: LEAD, email: EMAIL, answers: { fit: "discipline", want_by_april: TEXT } });
    expect(res.status).toBe(200);
    expect(lead().application).toEqual({ fit: "discipline", want_by_april: TEXT });
    expect(lead().application_submitted_at).toBeNull();
    expect(JSON.stringify(logs)).not.toContain(TEXT);
  });

  it("adds to earlier answers, and a changed answer replaces the old one", async () => {
    lead().application = { fit: "discipline", want_by_april: "old" };
    await send({ leadId: LEAD, email: EMAIL, answers: { want_by_april: "new", budget: "out_of_budget" } });
    expect(lead().application).toEqual({ fit: "discipline", want_by_april: "new", budget: "out_of_budget" });
  });

  it("never touches a finished application", async () => {
    lead().application = { fit: "discipline", birth_place: "Austin" };
    lead().application_submitted_at = "2026-12-20T10:00:00Z";
    await send({ leadId: LEAD, email: EMAIL, answers: { fit: "results_gap" } });
    expect(lead().application).toEqual({ fit: "discipline", birth_place: "Austin" });
  });

  it("needs the lead's own email", async () => {
    await send({ leadId: LEAD, email: "someone@else.com", answers: { fit: "discipline" } });
    expect(lead().application).toBeNull();
  });

  it("drops unknown, invalid and blank answers, and refuses a request with none left", async () => {
    await send({ leadId: LEAD, email: EMAIL, answers: { fit: "hacked", extra: "x", keeps_repeating: "  ", budget: "yes" } });
    expect(lead().application).toEqual({ budget: "yes" });
    expect((await send({ leadId: LEAD, email: EMAIL, answers: { fit: "hacked" } })).status).toBe(400);
  });
});
