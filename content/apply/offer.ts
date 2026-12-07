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
    "Ninety days with your own chart, read through psychology and timed to the turning points of early 2027. Reflective coaching that uses astrology, not prediction, built around the pattern behind one goal.",
  inclusions: [
    { title: "Your chart, prepared", body: "An intake and full chart preparation before your first session." },
    { title: "Four private sessions", body: "On video. You set the dates together with Gabs on your welcome call." },
    { title: "Your Q1 sky calendar", body: "The dates in early 2027 that matter for your chart." },
    { title: "Weekly check-ins", body: "Every Sunday, a rundown of your week in your personalised newsletter." },
    { title: "A before and after check-in", body: "One at the start and one at the end, so you can see what changed over the 90 days." },
    {
      title: "A heads-up for the rest of 2027",
      body: "Including the Astrocartography Magazine (valued at €100), to plan trips that bring out the themes in your chart and travel with more intention.",
    },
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
  forWho: [
    "You've done real inner work and still meet the same pattern.",
    "You want a framework, not a fortune.",
    "You can give four sessions and five minutes a week, from January to March.",
  ],
  notFor: [
    "You want predictions or quick answers.",
    "You need support through a crisis. Gabs will point you to the right help instead.",
    "You want a one-off reading. The Lab Draw or a single session suits that better.",
  ],
  howItWorks: [
    { title: "Book", body: "Your email and a few short questions, then pick a time. About two minutes." },
    { title: "15-minute call", body: "A short video call with Gabs to see whether the Q1 Lab fits you." },
    { title: "Start", body: "If it fits on both sides, you pay and book your welcome call, where you set your session dates together." },
  ],
  /** Variant B only: ties the instant reading to the offer. `{card}` and `{sun}` are filled in. */
  bridgeLine:
    "{card} and your {sun} Sun are a starting point. The Q1 Lab reads your whole chart over four sessions, January to March.",
} as const;
