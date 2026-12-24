// Pure helpers for showing /apply applications in the admin.
// Labels and option labels are read from content/apply/application.ts so the
// admin can never drift from the live form. Unknown keys (older form versions)
// are kept with their raw key as the label: nothing is silently dropped.
import { NOT_NOW, OUT_OF_BUDGET, QUESTIONS, type Question } from "@/content/apply/application";

export type AnswerRow = { key: string; label: string; value: string };

/** Funnel stage of an /apply lead, furthest step reached. */
export type FunnelStage = "started" | "applied" | "booked";

export const FUNNEL_STAGE_LABELS: Record<FunnelStage, string> = {
  started: "Started, not finished",
  applied: "Applied",
  booked: "Booked",
};

const QUESTION_BY_ID = new Map<string, Question>(QUESTIONS.map((q) => [q.id, q]));

/** A question's label as the admin shows it (the price differs per market, so it is left out). */
export function questionLabel(q: Question): string {
  return (q.kind === "choice" && q.adminLabel) || q.label;
}

function stringify(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return JSON.stringify(value);
}

function displayValue(q: Question | undefined, raw: unknown): string {
  const value = stringify(raw);
  if (q?.kind === "choice") {
    const opt = [...q.options, ...(q.retiredOptions ?? [])].find((o) => o.value === value);
    if (opt) return opt.adminLabel ?? opt.label;
  }
  return value;
}

/**
 * Turns `leads.application` into rows for display, in form order, followed by
 * any keys the current form doesn't know (in the order they were stored).
 * Returns [] for null, non-objects and empty objects.
 */
export function applicationToRows(application: unknown): AnswerRow[] {
  if (!application || typeof application !== "object" || Array.isArray(application)) return [];
  const app = application as Record<string, unknown>;
  const rows: AnswerRow[] = [];

  for (const q of QUESTIONS) {
    if (!Object.prototype.hasOwnProperty.call(app, q.id)) continue;
    rows.push({ key: q.id, label: questionLabel(q), value: displayValue(q, app[q.id]) });
  }
  for (const key of Object.keys(app)) {
    if (QUESTION_BY_ID.has(key)) continue;
    rows.push({ key, label: key, value: stringify(app[key]) });
  }
  return rows;
}

/**
 * CSV columns for a set of applications: every current question (form order),
 * then every unknown key seen in any of them (first-seen order).
 */
export function applicationColumns(applications: unknown[]): { key: string; label: string }[] {
  const cols = QUESTIONS.map((q) => ({ key: q.id, label: questionLabel(q) }));
  const seen = new Set(cols.map((c) => c.key));
  for (const app of applications) {
    if (!app || typeof app !== "object" || Array.isArray(app)) continue;
    for (const key of Object.keys(app)) {
      if (seen.has(key)) continue;
      seen.add(key);
      cols.push({ key, label: key });
    }
  }
  return cols;
}

/** One application's value for a CSV column ("" when unanswered). */
export function applicationCell(application: unknown, key: string): string {
  if (!application || typeof application !== "object" || Array.isArray(application)) return "";
  const app = application as Record<string, unknown>;
  if (!Object.prototype.hasOwnProperty.call(app, key)) return "";
  return displayValue(QUESTION_BY_ID.get(key), app[key]);
}

/**
 * The furthest funnel stage a lead reached. `eventTypes` are the lead's
 * lead_events types (may be empty if they couldn't be read). Leads with no
 * /apply signal at all return null (not an /apply lead).
 */
export function deriveFunnelStage(
  lead: { experiment_id?: string | null; application?: unknown; application_submitted_at?: string | null },
  eventTypes: Iterable<string> = [],
): FunnelStage | null {
  const types = new Set(eventTypes);
  if (types.has("lp_call_booked")) return "booked";
  if (types.has("lp_application_submitted") || lead.application_submitted_at || isComplete(lead.application)) {
    return "applied";
  }
  if (types.has("lp_email_captured") || lead.experiment_id) return "started";
  return null;
}

/** Every required question answered. Answers are saved as people go, so having some isn't enough. */
function isComplete(application: unknown): boolean {
  if (!application || typeof application !== "object") return false;
  const app = application as Record<string, unknown>;
  return QUESTIONS.every((q) => !q.required || Boolean(app[q.id]));
}

/**
 * The price answer an analytics event holds, or null when it isn't one. Events from before the
 * question became a choice carry no `reason` or `choice`: they mean "Not right now" and "Yes".
 */
export function priceAnswer(e: { event_name: string | null; props: Record<string, unknown> | null }): string | null {
  if (e.event_name === "lp_not_now") return e.props?.reason === OUT_OF_BUDGET ? OUT_OF_BUDGET : NOT_NOW;
  if (e.event_name === "lp_step_completed" && e.props?.step === "budget") {
    return typeof e.props.choice === "string" ? e.props.choice : "yes";
  }
  return null;
}

/** A price answer as the admin shows it. */
export const priceLabel = (value: string): string => displayValue(QUESTION_BY_ID.get("budget"), value);

/**
 * Fills in the two answers the visit's analytics events also hold (the first question and the
 * price), for people who left before answers were saved as they went. Saved answers win.
 * `events` must be oldest first, so the latest answer counts.
 */
export function withEventAnswers<T>(
  application: T,
  events: { event_name: string | null; props: Record<string, unknown> | null }[],
): T | Record<string, string> {
  const found: Record<string, string> = {};
  for (const e of events) {
    if (e.event_name === "lp_fit_answered" && typeof e.props?.fit === "string") found.fit = e.props.fit;
    const price = priceAnswer(e);
    if (price) found.budget = price;
  }
  return Object.keys(found).length ? { ...found, ...(application as Record<string, string> | null) } : application;
}

/** Test leads (`@example.com`) sit in production and inflate counts. */
export function isTestLead(email: string | null | undefined): boolean {
  return !!email && /@example\.com$/i.test(email.trim());
}
