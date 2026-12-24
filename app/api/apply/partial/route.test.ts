import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const LEAD = "3f2b8a1c-1d2e-4f5a-9b6c-7d8e9f0a1b2c";
const EMAIL = "secret.person@example.com";

type Lead = Record<string, unknown> & { id: string; email: string; name: string | null };
const db = vi.hoisted(() => ({ leads: [] as unknown[] }));
const rows = () => db.leads as Lead[];

/** A leads table that applies the real filters; other tables accept anything. */
function table(name: string) {
  if (name !== "leads") return { insert: async () => ({ error: null }) };
  const filters: ((l: Lead) => boolean)[] = [];
  let patch: Partial<Lead> | null = null;
  const match = () => rows().filter((l) => filters.every((f) => f(l)));
  const q = {
    upsert: async (r: Partial<Lead>) => {
      if (!rows().some((l) => l.email === r.email)) rows().push({ lp_variant: null, ...r, id: LEAD, name: r.name ?? null } as Lead);
      return { error: null };
    },
    select: () => q,
    update: (p: Partial<Lead>) => ((patch = p), q),
    eq: (k: string, v: unknown) => (filters.push((l) => l[k] === v), q),
    is: (k: string, v: unknown) => (filters.push((l) => l[k] === v), q),
    maybeSingle: async () => ({ data: match()[0] ?? null, error: null }),
    then: (done: (v: unknown) => void) => {
      if (patch) match().forEach((l) => Object.assign(l, patch));
      done({ error: null });
    },
  };
  return q;
}
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from: table }) }));
const ml = vi.hoisted(() => ({ addPartial: vi.fn(async () => "sub_1") }));
vi.mock("@/lib/apply/mailerlite", () => ml);
vi.mock("@/lib/apply/rateLimit", () => ({ partialLimiter: { allow: () => true } }));

import { POST } from "./route";

const send = (over: Record<string, unknown> = {}) =>
  POST(
    new Request("http://x/api/apply/partial", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: EMAIL, consent: true, market: "us", ...over }),
    }),
  );

describe("/api/apply/partial: first name", () => {
  let logs: unknown[][];
  beforeEach(() => {
    db.leads = [];
    ml.addPartial.mockClear();
    logs = [];
    for (const m of ["error", "log"] as const) vi.spyOn(console, m).mockImplementation((...a) => void logs.push(a));
  });
  afterEach(() => vi.restoreAllMocks());

  it("saves the name on a new lead and sends it to MailerLite", async () => {
    const res = await send({ name: "  Ana " });
    expect(await res.json()).toEqual({ ok: true, leadId: LEAD });
    expect(rows()[0].name).toBe("Ana");
    expect(ml.addPartial).toHaveBeenCalledWith(EMAIL, expect.objectContaining({ name: "Ana" }));
    expect(JSON.stringify(logs)).not.toContain("Ana");
  });

  it("accepts a missing name", async () => {
    expect((await send()).status).toBe(200);
    expect(rows()[0].name).toBeNull();
  });

  it("fills in a lead without a name, and never overwrites one or touches another lead", async () => {
    db.leads = [{ id: LEAD, email: EMAIL, name: null }, { id: "other", email: "other@example.com", name: null }];
    await send({ name: "Ana" });
    expect(rows().map((l) => l.name)).toEqual(["Ana", null]);
    await send({ name: "Mallory" });
    expect(rows().map((l) => l.name)).toEqual(["Ana", null]);
  });
});
