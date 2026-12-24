import { describe, expect, it } from "vitest";
import { STEPS } from "@/content/apply/application";
import { FORM_STEP_ORDER, buildJourneys, formStepLabel, median, summarise, type JourneyEvent } from "../journeys";

const T0 = Date.parse("2026-12-17T10:00:00Z");
const AD = { utm_source: "meta", utm_medium: "paid_social", utm_content: "c2_static_v1", qa: false };

/** [second, event, props, path] → events for one session */
const visit = (key: string, rows: [number, string, Record<string, unknown>?, string?][]): JourneyEvent[] =>
  rows.map(([s, event_name, props = {}, path]) => ({
    session_key: key,
    event_name,
    path: path ?? null,
    props: event_name.startsWith("lp_") ? { ...AD, ...props } : props,
    occurred_at: new Date(T0 + s * 1000).toISOString(),
  }));

const build = (events: JourneyEvent[], extra: Partial<Parameters<typeof buildJourneys>[0]> = {}) =>
  buildJourneys({ events, sessions: [], leads: [], bookedLeadIds: [], ...extra });

const open: [number, string, Record<string, unknown>?, string?][] = [
  [0, "page_view", {}, "/apply/us"],
  [0, "lp_view"],
  [1, "lp_section_viewed", { section: "hero" }],
];

describe("buildJourneys", () => {
  it("traces can't-pay-now through to the Lab card, and adds up time across both pages", () => {
    const [j] = build(
      visit("a", [
        ...open,
        [20, "lp_application_started"],
        [40, "lp_not_now"],
        [45, "lp_cta_clicked", { placement: "not_now_lab" }],
        [45, "lp_section_dwell", { section: "booking_form", ms: 40000 }],
        [45, "lp_leave", { section: "booking_form", active_seconds: 45, form_step: "not_now", video_pct: 0 }],
        [45, "session_end", { duration_ms: 45000 }],
        [46, "page_view", {}, "/lab"],
        [60, "lab_card_drawn", { card: "The Star" }],
        [106, "session_end", { duration_ms: 60000 }],
      ]),
    );
    expect(j).toMatchObject({ outcome: "lab", saidNotNow: true, drewCard: "The Star", openedLab: true, isAd: true, ad: "c2_static_v1" });
    expect(j).toMatchObject({ pageSeconds: 45, totalSeconds: 105, longest: "booking_form", formStep: "not_now" });
    expect(j.steps.map((s) => s.label)).toContain("Drew a Lab card: The Star");
  });

  it("uses the last leave when they switch tabs and come back", () => {
    const [j] = build(
      visit("a", [
        ...open,
        [10, "lp_leave", { section: "video", active_seconds: 10, video_pct: 15 }],
        [10, "session_end", { duration_ms: 10000 }],
        [90, "lp_leave", { section: "faq", active_seconds: 70, video_pct: 98 }],
      ]),
    );
    expect(j).toMatchObject({ outcome: "left", leftAt: "faq", videoPct: 98, pageSeconds: 70, totalSeconds: 70 });
  });

  it("keeps the old page's last events on the old page when the timestamps tie", () => {
    const [j] = build(visit("a", [...open, [30, "page_view", {}, "/lab"], [30, "lp_leave", { section: "hero", active_seconds: 30 }]]));
    expect(j.pageSeconds).toBe(30);
  });

  it("a booking wins over everything, including one only Cal confirmed", () => {
    const events = visit("a", [...open, [5, "lp_not_now"], [9, "lab_card_drawn", { card: "The Star" }]]);
    const leads = [{ id: "L1", email: "x@example.com", session_key: "a" }];
    expect(build(events)[0].outcome).toBe("lab");
    expect(build(events, { leads, bookedLeadIds: ["L1"] })[0]).toMatchObject({ outcome: "booked", email: "x@example.com" });
  });

  it("separates the remaining endings", () => {
    const end = (extra: [number, string][]) => build(visit("a", [...open, ...extra]))[0].outcome;
    expect(end([])).toBe("left");
    expect(end([[5, "lp_application_started"]])).toBe("form");
    expect(end([[5, "lp_application_started"], [6, "lp_not_now"]])).toBe("not_now");
    expect(end([[5, "lp_application_started"], [6, "lp_application_submitted"]])).toBe("applied");
  });

  it("drops bots and sessions that never opened the landing page; flags test visits", () => {
    const events = [...visit("bot", open), ...visit("home", [[0, "page_view", {}, "/"]]), ...visit("qa", [[0, "lp_view", { qa: true }]])];
    const js = build(events, { sessions: [{ session_key: "bot", device: "bot", country: null, is_bot: true }] });
    expect(js.map((j) => [j.sessionKey, j.qa])).toEqual([["qa", true]]);
  });

  it("says unknown, not zero, when no time or leave event arrived", () => {
    expect(build(visit("a", [[0, "lp_view"]]))[0]).toMatchObject({ totalSeconds: null, videoPct: null, longest: null, tracked: false });
  });
});

it("shows form answers in the timeline, by name only for the text questions", () => {
  const [j] = build(visit("a", [...open, [5, "lp_fit_answered", { fit: "discipline" }], [30, "lp_step_completed", { step: "april", step_number: 3 }], [60, "lp_step_completed", { step: "budget", step_number: 5 }]]));
  const labels = j.steps.map((s) => s.label);
  expect(labels.some((l) => l.startsWith("First answer: Discipline with my own goals"))).toBe(true);
  expect(labels).toContain("Answered: What they want by April");
  expect(labels).toContain("Said yes to the price");
  expect(j.price).toBe("Yes");
});

it("shows the price choice, and the latest one decides how the visit ended", () => {
  const out: [number, string, Record<string, unknown>] = [40, "lp_not_now", { reason: "out_of_budget" }];
  const [gone] = build(visit("a", [...open, [5, "lp_application_started"], out, [45, "lp_cta_clicked", { placement: "out_of_budget_stellar-insights" }]]));
  expect(gone).toMatchObject({ outcome: "not_now", price: "It's out of my budget" });
  expect(gone.steps.map((s) => s.label)).toEqual(expect.arrayContaining(["Said it's out of their budget", "Out of budget: tapped Stellar Insights"]));
  const [back] = build(visit("b", [...open, [5, "lp_application_started"], out, [60, "lp_step_completed", { step: "budget", step_number: 4, choice: "talk_first" }]]));
  expect(back).toMatchObject({ outcome: "form", saidNotNow: true, price: "Talk to Gabriela before I decide" });
  expect(back.steps.at(-1)?.label).toBe("Price: Talk to Gabriela before I decide");
});

describe("summarise", () => {
  it("counts every visit in exactly one ending, and finds who watched then left", () => {
    const js = build([
      ...visit("a", [...open, [2, "lp_section_viewed", { section: "video" }], [60, "lp_leave", { section: "video", active_seconds: 60, video_pct: 99 }]]),
      ...visit("b", [...open, [5, "lp_application_started"], [9, "lp_leave", { section: "booking_form", active_seconds: 9, form_step: "email", video_pct: 0 }]]),
      ...visit("c", [...open, [5, "lp_application_started"], [8, "lp_application_submitted"], [9, "lp_call_booked"]]),
    ]);
    const s = summarise(js);
    expect(s.outcomes.reduce((n, o) => n + o.count, 0)).toBe(3);
    expect(s.video.at(-1)).toMatchObject({ count: 1, leftAtVideo: 1 });
    expect(s.sections.find((x) => x.name === "hero")).toMatchObject({ seen: 3, leftHere: 0 });
    expect(s.formStops).toEqual([{ step: "email", label: "Email", count: 1 }]);
    expect(s.ads).toMatchObject([{ ad: "c2_static_v1", visits: 3, booked: 1 }]);
  });

  it("handles no visits", () => {
    expect(summarise([]).medianTotal).toBeNull();
  });
});

it("every form step has a readable label", () => {
  for (const s of STEPS) {
    expect(formStepLabel(s.id)).not.toBe(s.id);
    expect(FORM_STEP_ORDER).toContain(s.id);
  }
  // Older visits stopped at a step that no longer exists.
  expect(FORM_STEP_ORDER.indexOf("repeats")).toBe(FORM_STEP_ORDER.indexOf("april") + 1);
});

it("median ignores unknowns", () => {
  expect(median([null, 10, 20, 60])).toBe(20);
  expect(median([10, 20])).toBe(15);
});
