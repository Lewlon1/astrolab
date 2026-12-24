// Turns raw analytics events into one journey per visit to /apply, for /admin/landing-page.
// Pure: the page fetches, this decides. A visit = one analytics session (one browser tab),
// which carries on when the visitor goes from /apply to the free Lab.
import { FIT_STEP } from "@/content/apply/application";
import { priceAnswer, priceLabel } from "./applicationDisplay";
import { LP_SECTIONS, type LpSectionName } from "./dropoff";

export const JOURNEY_EVENTS = [
  "page_view",
  "session_end",
  "lp_view",
  "lp_section_viewed",
  "lp_section_dwell",
  "lp_leave",
  "lp_video_unmuted",
  "lp_cta_clicked",
  "lp_application_started",
  "lp_fit_answered",
  "lp_email_captured",
  "lp_step_completed",
  "lp_not_now",
  "lp_application_submitted",
  "lp_call_booked",
  "lab_card_drawn",
  "lab_birth_submitted",
  "lab_result_viewed",
] as const;

export type JourneyEvent = {
  session_key: string;
  event_name: string | null;
  path: string | null;
  props: Record<string, unknown> | null;
  occurred_at: string | null;
};
export type JourneySession = { session_key: string; device: string | null; country: string | null; is_bot: boolean | null };
export type JourneyLead = { id: string; email: string; session_key: string | null };

export const SECTION_LABELS: Record<LpSectionName, string> = {
  hero: "Headline",
  booking_form: "Booking form",
  video: "Video",
  call_steps: "What happens on the call",
  offer: "What the Q1 Lab includes",
  testimonials: "Testimonials",
  bio: "Gabriela's bio",
  faq: "FAQ",
  final_cta: "Closing call to action",
};

/** How a visit ended. Exactly one each; the first that applies, in this order, wins. */
export const OUTCOMES = ["booked", "applied", "lab", "not_now", "form", "left"] as const;
export type Outcome = (typeof OUTCOMES)[number];

export const OUTCOME_LABELS: Record<Outcome, string> = {
  booked: "Booked the call",
  applied: "Finished the form, didn't pick a time",
  lab: "Drew a free Lab card instead",
  not_now: "Said the price was out of reach, then stopped",
  form: "Started the form, then left",
  left: "Left without starting the form",
};

const FORM_STEP_LABELS: Record<string, string> = {
  fit: "First question",
  email: "Email",
  april: "What they want by April",
  repeats: "What keeps repeating",
  budget: "Price question",
  not_now: "Price out of reach",
  birth: "Birth details",
  calendar: "Calendar",
};
/** `repeats` was a step of its own until it joined `april`; older visits still stop there. */
export const FORM_STEP_ORDER = ["fit", "email", "april", "repeats", "budget", "not_now", "birth", "calendar"];
export const formStepLabel = (id: string | null) => (id ? (FORM_STEP_LABELS[id] ?? id) : "Unknown");

export type Journey = {
  sessionKey: string;
  startedAt: string;
  /** utm_content: the ad's name. Null when the link carried none. */
  ad: string | null;
  isAd: boolean;
  qa: boolean;
  device: string | null;
  country: string | null;
  email: string | null;
  leadId: string | null;
  outcome: Outcome;
  saidNotNow: boolean;
  /** Their latest answer to the price question, as text. Null if they didn't answer it. */
  price: string | null;
  drewCard: string | null;
  openedLab: boolean;
  /** Seconds on screen per section, and whether it was seen at all. */
  sections: { name: LpSectionName; seen: boolean; seconds: number }[];
  longest: LpSectionName | null;
  leftAt: LpSectionName | null;
  startedForm: boolean;
  formStep: string | null;
  /** Null = no leave event arrived, so it isn't known. */
  videoPct: number | null;
  videoSound: boolean;
  /** Seconds with the page on screen: the landing page, and every page of the visit. Null = unknown. */
  pageSeconds: number | null;
  totalSeconds: number | null;
  /** False for visits from before section tracking went live. */
  tracked: boolean;
  steps: { at: string; label: string }[];
};

const str = (v: unknown) => (typeof v === "string" && v ? v : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const isSection = (v: unknown): v is LpSectionName => (LP_SECTIONS as readonly unknown[]).includes(v);
const time = (e: JourneyEvent) => (e.occurred_at ? Date.parse(e.occurred_at) : 0);

/** Paid social clicks, as tagged in docs/ads/url-template.md. */
function isAdVisit(p: Record<string, unknown>): boolean {
  const source = str(p.utm_source)?.toLowerCase();
  const medium = str(p.utm_medium)?.toLowerCase();
  return medium === "paid_social" || source === "meta" || Boolean(medium && /^(cpc|paid|ppc)/.test(medium));
}

export const CTA_LABELS: Record<string, string> = {
  call_steps: "Tapped the booking button under the call steps",
  final: "Tapped the closing booking button",
  sticky: "Tapped the booking bar",
  not_now_lab: "Tapped through to the free Lab",
  "out_of_budget_astro-psyche-blend": "Out of budget: tapped Astro Psyche Blend",
  "out_of_budget_solar-return-session": "Out of budget: tapped Solar Return Session",
  "out_of_budget_stellar-insights": "Out of budget: tapped Stellar Insights",
  out_of_budget_services: "Out of budget: tapped through to all services",
};

/** One timeline line per event worth reading; null for the rest (dwell, leave, session events). */
function stepLabel(e: JourneyEvent): string | null {
  const p = e.props ?? {};
  switch (e.event_name) {
    case "page_view":
      return e.path ? `Opened ${e.path}` : null;
    case "lp_section_viewed":
      return isSection(p.section) ? `Saw: ${SECTION_LABELS[p.section]}` : null;
    case "lp_video_unmuted":
      return "Turned the video's sound on";
    case "lp_cta_clicked":
      return CTA_LABELS[str(p.placement) ?? ""] ?? "Tapped a button";
    case "lp_application_started":
      return "Started the booking form";
    case "lp_email_captured":
      return "Gave their email";
    case "lp_fit_answered": {
      const q = FIT_STEP.fields[0];
      const option = q.kind === "choice" ? q.options.find((o) => o.value === p.fit) : undefined;
      return option ? `First answer: ${option.label}` : "Answered the first question";
    }
    case "lp_step_completed":
      if (p.step !== "budget") return `Answered: ${formStepLabel(str(p.step))}`;
      return str(p.choice) ? `Price: ${priceLabel(str(p.choice)!)}` : "Said yes to the price";
    case "lp_not_now":
      return p.reason ? "Said it's out of their budget" : "Said they can't pay now";
    case "lp_application_submitted":
      return "Finished the form, calendar shown";
    case "lp_call_booked":
      return "Booked the call";
    case "lab_card_drawn":
      return `Drew a Lab card${str(p.card) ? `: ${str(p.card)}` : ""}`;
    case "lab_birth_submitted":
      return "Gave birth details in the Lab";
    case "lab_result_viewed":
      return "Saw their Lab reading";
    default:
      return null;
  }
}

/**
 * Time on screen. Each page_view starts a new page. On /apply the leave event has the full
 * on-screen time; other pages only have session_end, which stops at the first time the tab
 * is hidden, so those are a minimum.
 */
function timeOnSite(events: JourneyEvent[]): { page: number | null; total: number | null } {
  const pages: { apply: boolean; active: number; ended: number; known: boolean }[] = [];
  for (const e of events) {
    if (e.event_name === "page_view" || pages.length === 0) {
      pages.push({ apply: e.path ? e.path.startsWith("/apply") : true, active: 0, ended: 0, known: false });
    }
    const cur = pages[pages.length - 1];
    if (e.event_name === "lp_leave") {
      cur.active = Math.max(cur.active, num(e.props?.active_seconds));
      cur.known = true;
    } else if (e.event_name === "session_end") {
      cur.ended += num(e.props?.duration_ms) / 1000;
      cur.known = true;
    }
  }
  const sum = (list: typeof pages) =>
    list.some((p) => p.known) ? Math.round(list.reduce((n, p) => n + Math.max(p.active, p.ended), 0)) : null;
  return { page: sum(pages.filter((p) => p.apply)), total: sum(pages) };
}

function buildJourney(
  sessionKey: string,
  raw: JourneyEvent[],
  session: JourneySession | undefined,
  lead: JourneyLead | undefined,
  bookedLeadIds: ReadonlySet<string>,
): Journey | null {
  // Ties happen, since a page's events can share a millisecond: what closes the old page goes
  // first, then the new page_view, then whatever happened on it.
  const order = (e: JourneyEvent) =>
    e.event_name === "page_view" ? 1 : ["lp_section_dwell", "lp_leave", "session_end"].includes(e.event_name ?? "") ? 0 : 2;
  const events = [...raw].sort((a, b) => time(a) - time(b) || order(a) - order(b));
  const view = events.find((e) => e.event_name === "lp_view");
  if (!view) return null;
  const has = (name: string) => events.some((e) => e.event_name === name);
  const lastOf = (name: string) => events.filter((e) => e.event_name === name).at(-1);
  const vp = view.props ?? {};

  const seen = new Set<LpSectionName>();
  const seconds = new Map<LpSectionName, number>();
  for (const e of events) {
    const s = e.props?.section;
    if (!isSection(s)) continue;
    if (e.event_name === "lp_section_viewed") seen.add(s);
    if (e.event_name === "lp_section_dwell") seconds.set(s, (seconds.get(s) ?? 0) + num(e.props?.ms) / 1000);
  }
  const sections = LP_SECTIONS.map((name) => ({ name, seen: seen.has(name), seconds: Math.round(seconds.get(name) ?? 0) }));
  const top = [...sections].sort((a, b) => b.seconds - a.seconds)[0];

  const leaves = events.filter((e) => e.event_name === "lp_leave");
  const leave = leaves.at(-1)?.props;
  const card = lastOf("lab_card_drawn");
  const booked = has("lp_call_booked") || Boolean(lead && bookedLeadIds.has(lead.id));
  const saidNotNow = has("lp_not_now");
  // They can go back and choose again, so the latest answer decides how the visit ended.
  const priceEvent = events.filter((e) => priceAnswer(e)).at(-1);
  const startedForm = has("lp_application_started") || has("lp_email_captured");
  const outcome: Outcome = booked
    ? "booked"
    : has("lp_application_submitted")
      ? "applied"
      : card
        ? "lab"
        : priceEvent?.event_name === "lp_not_now"
          ? "not_now"
          : startedForm
            ? "form"
            : "left";

  const steps: Journey["steps"] = [];
  for (const e of events) {
    const label = stepLabel(e);
    if (label && e.occurred_at && steps.at(-1)?.label !== label) steps.push({ at: e.occurred_at, label });
  }
  if (booked && !has("lp_call_booked")) steps.push({ at: "", label: "Booked the call (confirmed by Cal)" });

  const t = timeOnSite(events);
  return {
    sessionKey,
    startedAt: view.occurred_at ?? "",
    ad: str(vp.utm_content),
    isAd: isAdVisit(vp),
    qa: events.some((e) => e.event_name?.startsWith("lp_") && e.props?.qa === true),
    device: session?.device ?? null,
    country: session?.country ?? null,
    email: lead?.email ?? null,
    leadId: lead?.id ?? null,
    outcome,
    saidNotNow,
    price: priceEvent ? priceLabel(priceAnswer(priceEvent)!) : null,
    drewCard: card ? (str(card.props?.card) ?? "Card") : null,
    openedLab: events.some((e) => e.event_name === "page_view" && e.path?.startsWith("/lab")),
    sections,
    longest: top.seconds > 0 ? top.name : null,
    leftAt: isSection(leave?.section) ? leave.section : null,
    startedForm,
    formStep: str(leave?.form_step),
    videoPct: leaves.length ? Math.max(...leaves.map((e) => num(e.props?.video_pct))) : null,
    videoSound: has("lp_video_unmuted"),
    pageSeconds: t.page,
    totalSeconds: t.total,
    tracked: seen.size > 0,
    steps,
  };
}

/** One journey per visit, newest first. Bots are dropped. */
export function buildJourneys(input: {
  events: JourneyEvent[];
  sessions: JourneySession[];
  leads: JourneyLead[];
  bookedLeadIds: string[];
}): Journey[] {
  const bySession = new Map<string, JourneyEvent[]>();
  for (const e of input.events) {
    const list = bySession.get(e.session_key);
    if (list) list.push(e);
    else bySession.set(e.session_key, [e]);
  }
  const sessions = new Map(input.sessions.map((s) => [s.session_key, s]));
  const leads = new Map(input.leads.filter((l) => l.session_key).map((l) => [l.session_key as string, l]));
  const booked = new Set(input.bookedLeadIds);
  const out: Journey[] = [];
  bySession.forEach((events, key) => {
    if (sessions.get(key)?.is_bot) return;
    const j = buildJourney(key, events, sessions.get(key), leads.get(key), booked);
    if (j) out.push(j);
  });
  return out.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function median(values: (number | null)[]): number | null {
  const v = values.filter((x): x is number => x !== null).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

/** The section that held this group longest, by total time on screen. */
function groupLongest(list: Journey[]): LpSectionName | null {
  const totals = LP_SECTIONS.map((name, i) => ({ name, s: list.reduce((n, j) => n + j.sections[i].seconds, 0) }));
  const top = totals.sort((a, b) => b.s - a.s)[0];
  return top.s > 0 ? top.name : null;
}

export const VIDEO_BUCKETS = [
  { label: "Didn't watch", min: 0 },
  { label: "Under 25%", min: 1 },
  { label: "25–49%", min: 25 },
  { label: "50–74%", min: 50 },
  { label: "75–94%", min: 75 },
  { label: "To the end", min: 95 },
] as const;

export type Summary = ReturnType<typeof summarise>;

export function summarise(all: Journey[]) {
  // Section, video and form detail only exists for visits made since tracking went live.
  const tracked = all.filter((j) => j.tracked);
  const gone = (j: Journey) => j.outcome !== "booked" && j.outcome !== "applied";

  const ads = new Map<string, Journey[]>();
  for (const j of all) {
    const key = j.ad ?? (j.isAd ? "Ad with no name" : "Not from an ad");
    ads.set(key, [...(ads.get(key) ?? []), j]);
  }

  const stopped = tracked.filter((j) => j.startedForm && gone(j));
  const stepCounts = new Map<string, number>();
  for (const j of stopped) stepCounts.set(j.formStep ?? "unknown", (stepCounts.get(j.formStep ?? "unknown") ?? 0) + 1);
  const rank = (s: string) => (FORM_STEP_ORDER.includes(s) ? FORM_STEP_ORDER.indexOf(s) : 99);

  return {
    visits: all.length,
    trackedVisits: tracked.length,
    medianTotal: median(all.map((j) => j.totalSeconds)),
    medianPage: median(all.map((j) => j.pageSeconds)),
    outcomes: OUTCOMES.map((outcome) => {
      const list = all.filter((j) => j.outcome === outcome);
      return {
        outcome,
        count: list.length,
        medianTotal: median(list.map((j) => j.totalSeconds)),
        longest: groupLongest(list),
      };
    }),
    notNow: {
      said: all.filter((j) => j.saidNotNow).length,
      drew: all.filter((j) => j.saidNotNow && j.drewCard).length,
      booked: all.filter((j) => j.saidNotNow && j.outcome === "booked").length,
    },
    sections: LP_SECTIONS.map((name, i) => {
      const saw = tracked.filter((j) => j.sections[i].seen);
      return {
        name,
        seen: saw.length,
        avgSeconds: saw.length ? saw.reduce((n, j) => n + j.sections[i].seconds, 0) / saw.length : null,
        leftHere: tracked.filter((j) => j.leftAt === name && gone(j)).length,
      };
    }),
    video: VIDEO_BUCKETS.map((b, i) => {
      const max = VIDEO_BUCKETS[i + 1]?.min ?? Infinity;
      const list = tracked.filter((j) => j.videoPct !== null && j.videoPct >= b.min && j.videoPct < max);
      return {
        label: b.label,
        count: list.length,
        leftAtVideo: list.filter((j) => j.leftAt === "video" && gone(j)).length,
        startedForm: list.filter((j) => j.startedForm).length,
        booked: list.filter((j) => j.outcome === "booked").length,
      };
    }),
    formStops: Array.from(stepCounts, ([step, count]) => ({ step, label: formStepLabel(step === "unknown" ? null : step), count })).sort(
      (a, b) => rank(a.step) - rank(b.step),
    ),
    formStopped: stopped.length,
    ads: Array.from(ads, ([ad, list]) => ({
      ad,
      visits: list.length,
      medianTotal: median(list.map((j) => j.totalSeconds)),
      startedForm: list.filter((j) => j.startedForm).length,
      lab: list.filter((j) => j.drewCard).length,
      booked: list.filter((j) => j.outcome === "booked").length,
    })).sort((a, b) => b.visits - a.visits),
  };
}
