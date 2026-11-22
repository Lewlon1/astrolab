// DRAFT — Gabs to rewrite in her voice
// The Q1 Lab, as set in Acquisition Bible v3 section 3 (12 Nov 2026). Name, price, places
// and session weeks wait on Gabs's answer to OQ 1 (due Sun 15 Nov). Change them here;
// no component holds offer copy.

export const MARKETS = ["uk", "us"] as const;
export type Market = (typeof MARKETS)[number];

export function isMarket(v: unknown): v is Market {
  return typeof v === "string" && (MARKETS as readonly string[]).includes(v);
}

export type Price = {
  /** Full price as shown, e.g. "£429". */
  full: string;
  /** Instalment option as shown, or null to hide it. */
  instalments: string | null;
};

export const OFFER = {
  // Working name (OQ 1).
  name: "The Q1 Lab",
  // Describes what they do, not a result they are promised.
  outcome:
    "Ninety days with your own chart, read through psychology and timed to the turning points of early 2027. Reflective coaching that uses astrology, not prediction. You leave with a tested understanding of the pattern behind one goal, the evidence in your own tracker, and a plan for April onwards.",
  inclusions: [
    { title: "Your chart, prepared", body: "An intake and full chart preparation before your first session." },
    {
      title: "Four private sessions",
      body: "On video, in the weeks of 11 January (75 minutes), 1 February, 22 February and 29 March (60 minutes each).",
    },
    { title: "Your Q1 sky calendar", body: "The dates in early 2027 that matter for your chart." },
    { title: "The weekly Lab tracker", body: "Five minutes a week to note what you see, so each session starts from evidence." },
    { title: "Two voice-note check-ins", body: "Between sessions, for when something comes up." },
    { title: "A written Lab report", body: "What you tested, what you found, and your plan for April onwards." },
  ],
  // Paid in full. Dollar price is v3's guess until Gabs confirms (OQ 1, OQ 6).
  price: {
    uk: { full: "£429", instalments: null },
    us: { full: "$549", instalments: null },
  } satisfies Record<Market, Price>,
  /** Shown beside the price. */
  priceNote: "Paid in full",
  /** Real cap only. Set to null if Gabs does not confirm one. */
  cap: "10 places in the January cohort." as string | null,
  // Gabs's wording from the ad-to-call journey (20 Nov).
  forWho: [
    "You've done the inner work, but somehow keep finding yourself in the same patterns.",
    "You're ready for a disciplined framework, not another fortune-telling session.",
    "You want to understand yourself more deeply and turn that awareness into meaningful action.",
    "You're willing to commit to four sessions through 90 days and just five minutes of weekly reflection.",
  ],
  notFor: [
    "You want predictions or quick answers.",
    "You need support through a crisis. Gabs will point you to the right help instead.",
    "You want a one-off reading. The Lab Draw or a single session suits that better.",
  ],
  /** The method in three questions (mockup "Why · Where · How"). */
  method: {
    eyebrow: "The Astro Psyche Lab method",
    title: "Like any good investigation, it comes down to three questions",
    intro:
      "\"I know exactly what I need to do. I just don't do it.\" The reason is rarely effort. It's a story about yourself that isn't true, and you still believe it, often the one you're sure you've already worked through.",
    steps: [
      { word: "Why", lens: "Psychology", body: "Why you still believe it: what the story protects you from, and what it costs you now." },
      { word: "Where", lens: "Your chart", body: "Where and when it started. The chart is the map of where and when the pattern took hold." },
      { word: "How", lens: "One to one", body: "How you move forward. Knowing isn't enough, so the sessions are about changing it before it runs 2027 for you." },
    ],
  },
  /** For people the price doesn't suit right now: the free Lab, not a dead end. */
  notRightNow: {
    title: "Not the right time?",
    body: "Start with the free Lab Draw: pick a card and see your chart. You'll hear first when the next group opens.",
    cta: "Open the free Lab",
    href: "/lab",
  },
  howItWorks: [
    { title: "Apply", body: "Your email and three short questions. About two minutes." },
    { title: "15-minute call", body: "A short video call with Gabs to see whether the Q1 Lab fits you." },
    { title: "Start", body: "If it fits on both sides, you pay and get your welcome note. Sessions start the week of 11 January." },
  ],
  /** Variant B only: ties the instant reading to the offer. `{card}` and `{sun}` are filled in. */
  bridgeLine:
    "{card} and your {sun} Sun are a starting point. The Q1 Lab reads your whole chart over four sessions, January to March.",
} as const;
