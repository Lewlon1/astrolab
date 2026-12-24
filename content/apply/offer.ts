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
  /**
   * Instalment option as shown, or null to hide it here and on the form's price question.
   * Say the total when it differs from the full price, e.g. "Three payments of $199 ($597 in total)".
   */
  instalments: string | null;
};

export const OFFER = {
  // Working name (OQ 1).
  name: "The Q1 Lab",
  // Describes what they do, not a result they are promised.
  outcome:
    "Ninety days with your own chart, read through psychology and timed to the turning points of early 2027. Reflective coaching that uses astrology, not prediction, built around the pattern behind one goal.",
  // In the order the client meets them.
  inclusions: [
    {
      title: "Your chart, prepared",
      body: "An intake and full chart preparation before anything else.",
    },
    {
      title: "A 30-minute welcome call",
      body: "Before you start: you align on expectations and set your session dates together.",
    },
    {
      title: "Your Q1 sky calendar",
      body: "The dates in early 2027 that matter for your chart.",
    },
    {
      title: "Four private 90-minute sessions",
      body: "One-to-one on video with Gabriela, from January to March.",
    },
    {
      title: "12 weekly check-ins",
      body: "Every Sunday, in your own time: a rundown of your week in your personalised newsletter.",
    },
    {
      title: "A 30-minute closing call",
      body: "At the end of the 90 days: you look back together at your progress and what changed.",
    },
  ],
  // Paid in full. Dollar price set to $589 by Lewis on 14 Dec 2026.
  // Instalments stay hidden until Lewis confirms the amounts and due dates (asked 24 Dec 2026).
  price: {
    uk: { full: "£429", instalments: null },
    us: { full: "$589", instalments: null },
  } as Record<Market, Price>,
  /** Places line, shown in the hero facts and under the price. Set to null to hide it. */
  cap: "Limited places, offered at Gabriela's discretion." as string | null,
  forWho: [
    "You've done real inner work and still meet the same pattern.",
    "You want a framework, not a fortune.",
    "You can give four sessions and five minutes a week, from January to March.",
  ],
  notFor: [
    "You want predictions or quick answers.",
    "You need support through a crisis. Gabriela will point you to the right help instead.",
    "You want a one-off reading. The Lab Draw or a single session suits that better.",
  ],
  howItWorks: [
    { title: "Book", body: "Your email and a few short questions, then pick a time. About two minutes." },
    { title: "Free discovery call", body: "Twenty minutes on video with Gabriela to see whether the Q1 Lab fits you." },
    { title: "Start", body: "If it's a fit for you both, you book your welcome call and set your session dates together." },
  ],
  /** Variant B only: ties the instant reading to the offer. `{card}` and `{sun}` are filled in. */
  bridgeLine:
    "{card} and your {sun} Sun are a starting point. The Q1 Lab reads your whole chart over four sessions, January to March.",
} as const;
