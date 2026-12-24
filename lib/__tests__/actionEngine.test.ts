import { describe, expect, it } from "vitest";
import { generateBatch } from "../actionEngine";
import { DEFAULT_WEIGHTS, groupEventsByLead, scoreAndRank } from "../leadScoring";
import type { Lead, LeadEvent } from "@/types";

const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const V2 = "2026-12-24.v2";

const lead = (id: string, over: Partial<Lead> = {}): Lead => ({
  id, name: null, email: `${id}@mail.test`, source: "website_form", status: "new", notes: null,
  created_at: ago(5), experiment_id: "lp_r1", ...over,
});
const event = (lead_id: string, type: string, days: number, detail: Record<string, unknown> = {}): LeadEvent => ({
  id: `${lead_id}-${type}-${days}`, lead_id, type, detail, source: "website", occurred_at: ago(days), created_at: ago(days),
});
const captured = (id: string, days = 5, consent_version = V2) => event(id, "lp_email_captured", days, { consent_version });

/** Today's lead tasks, through the real scoring. */
const tasks = (leads: Lead[], events: LeadEvent[] = []) =>
  generateBatch({
    scoredLeads: scoreAndRank(leads, groupEventsByLead(events), DEFAULT_WEIGHTS),
    rituals: [], targets: [], today: "2026-12-24", usedKeys: new Set(), suppressedKeys: new Set(), engagedYesterday: new Set(),
  }).items.filter((i) => i.lead_id);

describe("email tasks for /apply leads", () => {
  it("asks for an email, not a voice note, and links to the lead's answers", () => {
    const application = { fit: "discipline", want_by_april: "SECRET WORDS", budget: "talk_first" };
    const [t, ...rest] = tasks([lead("a", { name: "Ana", application })], [captured("a")]);
    expect(rest).toEqual([]);
    expect(t).toMatchObject({ type: "email_follow_up", tier: 1, title: "Email Ana", est_minutes: 5, link: "/admin/leads?lead=a" });
    expect(t.reason).toBe("Stopped at the birth details. Price answer: Talk to Gabriela before I decide.");
    expect(JSON.stringify(t)).not.toContain("SECRET");
  });

  it("says where each one stopped", () => {
    const reason = (over: Partial<Lead>) => tasks([lead("a", over)], [captured("a")])[0].reason;
    expect(reason({})).toBe("Gave their email and hasn't booked.");
    expect(reason({ application: { fit: "discipline" } })).toBe("Stopped before answering the price question.");
    expect(reason({ application: { budget: "out_of_budget" } })).toContain("Stopped at the price question. Price answer: It's out of my budget.");
    expect(reason({ application: { budget: "pay_full" }, application_submitted_at: ago(1) })).toBe("Finished the form but didn't pick a time. Price answer: Pay in full.");
  });

  it("warns when they only agreed to emails about the Q1 Lab", () => {
    expect(tasks([lead("a")], [captured("a", 5, "2026-11-13.v1")])[0].reason).toContain("Q1 Lab emails only");
    expect(tasks([lead("a")])[0].reason).toContain("Q1 Lab emails only");
  });

  it("doesn't come back after Done, however long ago, unless they return", () => {
    expect(tasks([lead("a", { last_actioned_at: ago(4) })], [captured("a", 5), event("a", "actioned", 4)])).toEqual([]);
    expect(tasks([lead("a")], [captured("a", 5), event("a", "actioned", 4), captured("a", 1)])).toHaveLength(1);
  });

  it("leaves booked, test and unsubscribed leads alone", () => {
    expect(tasks([lead("a")], [captured("a"), event("a", "lp_call_booked", 1)])).toEqual([]);
    expect(tasks([lead("a", { email: "qa@example.com" })], [captured("a")])).toEqual([]);
    expect(tasks([lead("a", { unsubscribed: true })], [captured("a")])).toEqual([]);
  });

  it("puts people who chose a way forward first, and out of budget last", () => {
    const by = (id: string, budget: string | null, days: number) =>
      lead(id, { created_at: ago(days), application: budget ? { budget } : { fit: "discipline" } });
    const list = [by("out", "out_of_budget", 1), by("old_no", "not_now", 2), by("none", null, 3), by("deposit", "deposit_later", 4), by("talk", "talk_first", 5)];
    expect(tasks(list).map((t) => t.lead_id)).toEqual(["deposit", "talk", "none", "out", "old_no"]);
  });

  it("keeps voice notes for Instagram leads, from /apply or not", () => {
    const list = tasks([lead("ig", { ig_handle: "@ana" }), lead("other", { experiment_id: null })]);
    expect(list.map((t) => t.type)).toEqual(["voice_note", "voice_note"]);
  });
});
