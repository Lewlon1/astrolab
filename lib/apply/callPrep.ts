// Gabs's 5-minute call prep for an /apply lead (journey step 14): everything the
// page learned, laid out in the order of the call script. Pure; used by the admin
// lead drawer. Reads leads.application, or the leads.notes fallback that
// saveApplication writes when lp_variants_v1.sql hasn't been run.
import { CONCEPTS, resolveConcept, type ConceptKey } from "@/content/apply/concepts";
import { OFFER, isMarket, type Market } from "@/content/apply/offer";
import { QUESTIONS } from "@/content/apply/application";

const WHICH = QUESTIONS.find((q) => q.id === "which_sounds_like_you");
const whichLabel = (v: string | null) =>
  v && WHICH?.kind === "choice" ? (WHICH.options.find((o) => o.value === v)?.label ?? v) : v;

export type PrepLead = {
  name: string | null;
  notes?: string | null;
  concept?: string | null;
  market?: string | null;
  utm_content?: string | null;
  experiment_id?: string | null;
  application?: Record<string, unknown> | null;
};

export type PrepEvent = { type: string; detail: Record<string, unknown> | null; occurred_at?: string | null };

export type CallPrep = {
  name: string | null;
  concept: ConceptKey;
  /** The hero headline the visitor landed on: the ad's idea in one line. */
  hook: string;
  /** Which ad (utm_content), when the click carried it. */
  ad: string | null;
  market: Market | null;
  price: string | null;
  card: string | null;
  sun: string | null;
  moon: string | null;
  /** The one-tap answer, as the label they chose. */
  which: string | null;
  april: string | null;
  repeat: string | null;
  birth: { date: string | null; place: string | null; time: string | null };
  call: { timeZone: string | null; startTime: string | null } | null;
  /** The script's mirror sentence, filled with their own words. */
  mirror: string | null;
};

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);

/** The application answers, from the column or the notes fallback. */
export function readApplication(lead: PrepLead): Record<string, unknown> | null {
  if (lead.application && typeof lead.application === "object") return lead.application;
  const m = /^Application \S+\n(\{[\s\S]*\})\s*$/.exec(lead.notes ?? "");
  if (!m) return null;
  try {
    const parsed = JSON.parse(m[1]) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Latest event of a type (events may come in any order). */
function latest(events: PrepEvent[], type: string): PrepEvent | null {
  let best: PrepEvent | null = null;
  for (const e of events) {
    if (e.type !== type) continue;
    if (!best || (e.occurred_at ?? "") > (best.occurred_at ?? "")) best = e;
  }
  return best;
}

/** Null when the lead didn't come through /apply. */
export function buildCallPrep(lead: PrepLead, events: PrepEvent[]): CallPrep | null {
  const app = readApplication(lead);
  const captured = latest(events, "lp_email_captured");
  const booked = latest(events, "lp_call_booked");
  if (!app && !lead.experiment_id && !captured && !booked) return null;

  const d = captured?.detail ?? {};
  const bd = booked?.detail ?? {};
  const concept = resolveConcept(lead.concept ?? d.concept);
  const rawMarket = lead.market ?? d.market;
  const market = isMarket(rawMarket) ? rawMarket : null;
  const april = str(app?.want_by_april);
  const repeat = str(app?.keeps_repeating);

  return {
    name: str(lead.name) ?? str(app?.first_name),
    concept,
    hook: CONCEPTS[concept].headline,
    ad: str(lead.utm_content) ?? str(d.utm_content),
    market,
    price: market ? OFFER.price[market].full : null,
    card: str(d.lab_card),
    sun: str(d.sun_sign),
    moon: str(d.moon_sign),
    which: whichLabel(str(app?.which_sounds_like_you)),
    april,
    repeat,
    birth: { date: str(app?.birth_date), place: str(app?.birth_place), time: str(app?.birth_time) },
    call: booked ? { timeZone: str(bd.time_zone), startTime: str(bd.start_time) } : null,
    mirror: april && repeat ? `So if I've got this right: you want ${april}, and what keeps getting in the way is ${repeat}.` : null,
  };
}

/** Plain text for the Prep card: paste it wherever Gabs reads from on the call. */
export function callPrepText(p: CallPrep): string {
  const lines = [
    `CALL PREP — ${p.name ?? "(no name yet)"}`,
    `Ad idea (${p.concept}${p.ad ? `, ad ${p.ad}` : ""}): ${p.hook}`,
    p.price ? `Price they saw: ${p.price}, paid in full` : null,
    p.card ? `Drew on the page: ${p.card}${p.sun ? ` · Sun ${p.sun}` : ""}${p.moon ? ` · Moon ${p.moon}` : ""}` : null,
    p.call?.timeZone ? `Their time zone: ${p.call.timeZone}` : null,
    "",
    p.which ? `Sounds like: ${p.which}` : null,
    `By April they want: ${p.april ?? "—"}`,
    `What keeps repeating: ${p.repeat ?? "—"}`,
    `Born: ${[p.birth.date, p.birth.time ?? "time unknown", p.birth.place].filter(Boolean).join(", ") || "—"}`,
    "",
    p.mirror ? `Mirror: ${p.mirror}` : null,
    "One placement: ",
    "One Q1 2027 transit: ",
    "Decision: likely fit / unsure / refer",
  ];
  return lines.filter((l): l is string => l !== null).join("\n");
}
