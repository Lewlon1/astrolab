// Where visitors stop on /apply. Pure helpers, used by LpSection, LpLeave and Video.

/** Page A's sections in scroll order. The names are what supabase/sql/lp_dropoff_report_v1.sql groups by. */
export const LP_SECTIONS = [
  "hero",
  "booking_form",
  "video",
  "call_steps",
  "offer",
  "testimonials",
  "bio",
  "faq",
  "final_cta",
] as const;
export type LpSectionName = (typeof LP_SECTIONS)[number];

/** What the visitor has done so far; sent with lp_leave. Kept in a ref, so updating it never re-renders. */
export type LpProgress = {
  furthest: LpSectionName | null;
  /** The booking-form step showing now, and whether they have answered anything. */
  formStep: string | null;
  formStarted: boolean;
  videoSeconds: number;
  videoPct: number;
  videoSound: boolean;
};

export const newProgress = (): LpProgress => ({
  furthest: null,
  formStep: null,
  formStarted: false,
  videoSeconds: 0,
  videoPct: 0,
  videoSound: false,
});

/** The later of two sections in page order. */
export function furthestOf(a: LpSectionName | null, b: LpSectionName): LpSectionName {
  return a && LP_SECTIONS.indexOf(a) >= LP_SECTIONS.indexOf(b) ? a : b;
}

type Box = { top: number; bottom: number };

/** Pixels of a box that are inside the viewport. */
export function visiblePx({ top, bottom }: Box, viewportHeight: number): number {
  return Math.max(0, Math.min(bottom, viewportHeight) - Math.max(top, 0));
}

/** The section filling most of the screen, or null when none is showing (e.g. the footer). */
export function mostVisible<T extends string>(sections: (Box & { name: T })[], viewportHeight: number): T | null {
  let best: T | null = null;
  let bestPx = 0;
  for (const s of sections) {
    const px = visiblePx(s, viewportHeight);
    if (px > bestPx) {
      best = s.name;
      bestPx = px;
    }
  }
  return best;
}

/**
 * The section to blame for a leave. Usually the one filling most of the screen, but a visitor who
 * has started the booking form and can still see a good part of it left from the form: on a phone
 * the later form steps are short, so the video below can take up more of the screen.
 */
export function leftAt<T extends string>(
  sections: (Box & { name: T })[],
  viewportHeight: number,
  formStarted: boolean,
): T | null {
  if (formStarted) {
    const form = sections.find((s) => s.name === "booking_form");
    if (form && visiblePx(form, viewportHeight) >= viewportHeight / 4) return form.name;
  }
  return mostVisible(sections, viewportHeight);
}

/** Seconds of playback between two timeupdates. Jumps (replay, stalls, a hidden tab) count as nothing. */
export function playedBetween(prev: number, now: number): number {
  const d = now - prev;
  return d > 0 && d < 2 ? d : 0;
}

export const VIDEO_MILESTONES = [25, 50, 75] as const;

/** Milestones passed when the watched share goes from one percentage to another. */
export function milestonesPassed(fromPct: number, toPct: number): number[] {
  return VIDEO_MILESTONES.filter((m) => fromPct < m && toPct >= m);
}
