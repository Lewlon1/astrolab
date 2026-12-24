// Validation for the /apply POST routes. Pure; shared by routes and tests.
// Error messages say what to fix and never echo the input back.
import { APPLICATION_UI, QUESTIONS, type Question } from "@/content/apply/application";
import { resolveConcept, type ConceptKey } from "@/content/apply/concepts";
import { isMarket, type Market } from "@/content/apply/offer";

export type Utm = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
};

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Validated<T> = { ok: true; value: T } | { ok: false; field: string; message: string };

const fail = (field: string, message: string) => ({ ok: false as const, field, message });

const shortStr = (v: unknown, max: number): string | null =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

export function parseUtm(v: unknown): Utm {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  return {
    utm_source: shortStr(o.utm_source, 200),
    utm_medium: shortStr(o.utm_medium, 200),
    utm_campaign: shortStr(o.utm_campaign, 200),
    utm_content: shortStr(o.utm_content, 300),
    utm_term: shortStr(o.utm_term, 200),
  };
}

export function normaliseEmail(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const e = v.trim().toLowerCase();
  return e.length <= 254 && EMAIL_RE.test(e) ? e : null;
}

export const NAME_MAX = 60;

/** A first name as stored: control characters out, spaces collapsed, cut to NAME_MAX. Null when empty. */
export function normaliseName(v: unknown): string | null {
  if (typeof v !== "string") return null;
  // eslint-disable-next-line no-control-regex
  const name = v.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  return name.slice(0, NAME_MAX).trim() || null;
}

export type PartialInput = {
  email: string;
  /** Null from variant B's gate and the Lab demo, which don't ask. */
  name: string | null;
  consentVersion: string;
  concept: ConceptKey;
  market: Market;
  utm: Utm;
  sessionKey: string | null;
  /** Variant B: what the reading showed, for MailerLite fields. Never birth data. */
  reading: { card: string; sun: string; moon: string } | null;
};

export function validatePartial(body: unknown): Validated<PartialInput> {
  if (!body || typeof body !== "object") return fail("form", APPLICATION_UI.errors.generic);
  const b = body as Record<string, unknown>;
  const email = normaliseEmail(b.email);
  if (!email) return fail("email", APPLICATION_UI.errors.email);
  if (b.consent !== true) return fail("consent", APPLICATION_UI.errors.consent);
  if (!isMarket(b.market)) return fail("form", APPLICATION_UI.errors.generic);
  let reading: PartialInput["reading"] = null;
  if (b.reading && typeof b.reading === "object") {
    const r = b.reading as Record<string, unknown>;
    const card = shortStr(r.card, 60);
    const sun = shortStr(r.sun, 40);
    const moon = shortStr(r.moon, 40);
    if (card && sun && moon) reading = { card, sun, moon };
  }
  return {
    ok: true,
    value: {
      email,
      name: normaliseName(b.name),
      consentVersion: shortStr(b.consentVersion, 40) ?? "unknown",
      concept: resolveConcept(b.concept),
      market: b.market,
      utm: parseUtm(b.utm),
      sessionKey: shortStr(b.sessionKey, 64),
      reading,
    },
  };
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export const ADULT_AGE = 18;
export const EARLIEST_BIRTH_DATE = "1900-01-01";

/** The latest birth date (YYYY-MM-DD) of someone who is 18 today, in UTC. */
export function latestBirthDate(now: Date = new Date()): string {
  const year = now.getUTCFullYear() - ADULT_AGE;
  const month = now.getUTCMonth();
  // 29 Feb has no match in a common year: day 0 of the next month is this month's last day.
  const day = Math.min(now.getUTCDate(), new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

/** YYYY-MM-DD (what <input type="date"> sends), a real calendar day, from 1900, 18 or more years ago. */
export function isBirthDate(v: string, now: Date = new Date()): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return false;
  return v >= EARLIEST_BIRTH_DATE && v <= latestBirthDate(now);
}

export type ApplicationInput = {
  leadId: string;
  email: string;
  answers: Record<string, string>;
};

/** What to fix in a non-empty answer, or null when it's fine. */
function answerProblem(q: Question, v: string): string | null {
  // Retired values still come from pages opened before a deploy.
  if (q.kind === "choice") return [...q.options, ...(q.retiredOptions ?? [])].some((o) => o.value === v) ? null : APPLICATION_UI.errors.choice;
  if (q.kind === "date") return isBirthDate(v) ? null : APPLICATION_UI.errors.date;
  if (q.kind === "time") return TIME_RE.test(v) ? null : APPLICATION_UI.errors.time;
  return v.length > q.maxLength ? APPLICATION_UI.errors.tooLong.replace("{max}", String(q.maxLength)) : null;
}

/** The lead and whichever answers are valid so far, or null if there is nothing to save. */
export function validateProgress(body: unknown): ApplicationInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const email = normaliseEmail(b.email);
  if (!email || typeof b.leadId !== "string" || !UUID_RE.test(b.leadId)) return null;
  const raw = b.answers && typeof b.answers === "object" ? (b.answers as Record<string, unknown>) : {};
  const answers: Record<string, string> = {};
  for (const q of QUESTIONS) {
    const given = raw[q.id];
    const v = typeof given === "string" ? given.trim() : "";
    if (v && !answerProblem(q, v)) answers[q.id] = v;
  }
  return Object.keys(answers).length ? { leadId: b.leadId, email, answers } : null;
}

/** Validates the full application against content/apply/application.ts. */
export function validateApplication(body: unknown): Validated<ApplicationInput> {
  if (!body || typeof body !== "object") return fail("form", APPLICATION_UI.errors.generic);
  const b = body as Record<string, unknown>;
  const email = normaliseEmail(b.email);
  if (!email) return fail("email", APPLICATION_UI.errors.email);
  const leadId = typeof b.leadId === "string" && UUID_RE.test(b.leadId) ? b.leadId : null;
  if (!leadId) return fail("form", APPLICATION_UI.errors.generic);
  const raw = b.answers && typeof b.answers === "object" ? (b.answers as Record<string, unknown>) : {};

  const answers: Record<string, string> = {};
  for (const q of QUESTIONS) {
    const v = typeof raw[q.id] === "string" ? (raw[q.id] as string).trim() : "";
    if (!v) {
      if (q.required) return fail(q.id, q.kind === "choice" ? APPLICATION_UI.errors.choice : APPLICATION_UI.errors.required);
      continue;
    }
    const problem = answerProblem(q, v);
    if (problem) return fail(q.id, problem);
    answers[q.id] = v;
  }
  return { ok: true, value: { leadId, email, answers } };
}
