// DRAFT — Gabs to rewrite in her voice
// Copy for the /apply page layout taken from the "Why · Where · How" mockup
// (docs/prototypes/why-where-how-landing.html): video at the top, the booking quiz above
// the fold, then the call, the problem, the method, the offer, proof, FAQ.
// Offer facts (price, places, call length, dates) come from offer.ts, never from here.
// Gabs's credential is left out until its wording is agreed (OQ 5).

export const WHO = {
  name: "Gabriela",
  role: "Founder, The Astro Psyche Lab",
  photo: { src: "/images/gabriela_door.jpg", alt: "Gabriela" },
} as const;

/** Short facts under the headline. The places line (`cap`) comes from offer.ts. */
export const OFFER_LINE = {
  call: "Free discovery call",
  program: "The Q1 Lab · 4 private sessions",
} as const;

/**
 * The page video. While `src` is null the block is hidden on the live page and shows a
 * labelled placeholder only in QA mode (?v=a), so the layout can be checked.
 */
export const VIDEO = {
  // Gabs_landing_video_4x5_v4, re-encoded for the web (720×900, H.264, about 8 MB).
  src: "/videos/gabs-landing-q1.mp4" as string | null,
  /** WebVTT captions. The current video has its captions burned in, so none is needed. */
  captions: null as string | null,
  poster: "/images/gabs-landing-q1-poster.jpg",
  length: "1:00",
  label: "Watch first",
  caption: "What happens before you book.",
  unmute: "Tap for sound",
  mute: "Sound off",
  play: "Play the video",
  // Script: "Gabs — landing page video script (Q1 Lab)" doc. Delivered 4:5, 1:00, captions burned in.
  placeholder: "Video goes here: Gabriela, 4:5, about 1:00.",
} as const;

export const QUIZ = {
  eyebrow: "Start here",
  title: "Book your free discovery call",
  intro: "A few quick questions, then pick a time.",
} as const;

export const CALL = {
  eyebrow: "What happens on the discovery call",
  title: "Twenty minutes on video, with Gabriela herself",
  steps: [
    { title: "Introductions", body: "You meet Gabriela and tell her the goal you want to be different this year." },
    {
      title: "How the method works",
      body: "The Astro Psyche Lab method: three questions, worked through in order.",
      method: true,
    },
    {
      title: "Your Q1, mapped from your chart",
      body: "Gabriela will already have your chart. She walks you through what 90 days together would look like, step by step, for the change you're after. Then you decide together if it fits.",
    },
  ],
  cta: "Book your free discovery call",
} as const;

/** The Why · Where · How method, explained inside step 2 of the call (CALL.steps). */
export const METHOD = {
  rows: [
    { word: "Why", line: "Why you still believe it.", source: "Psychology", body: "What the story protects you from, and what it costs you now." },
    { word: "Where", line: "Where it shows up.", source: "Your chart", body: "The chart is the map: it shows where the pattern sits and when it tends to come up." },
    { word: "How", line: "How you change it.", source: "90 days with Gabriela", body: "Knowing isn't enough. You test one change from January to March, before it runs 2027 for you." },
  ],
} as const;


export const FINAL = {
  title: "Don't let the same story run 2027",
  body: "Book your free 20-minute discovery call. You'll both see if it's the right fit.",
  cta: "Book your free discovery call",
} as const;

export const STICKY = { cta: "Book your free discovery call" } as const;

/**
 * "It's out of my budget" on the price question: the paid single sessions, chosen by need.
 * Name, price, length and booking link come from the `services` table, never from here.
 */
export const OUT_OF_BUDGET_UI = {
  title: "That's fine. Which of these sounds like what you need?",
  /** In the order shown, by services.slug. */
  sessions: [
    { slug: "astro-psyche-blend", need: "You're new to your chart and want a first look." },
    { slug: "solar-return-session", need: "You want to look at the year ahead." },
    { slug: "stellar-insights", need: "You want to go deep on patterns and blind spots." },
  ],
  currency: "Single sessions are charged in euros.",
  book: "Book {name}",
  /** When the sessions can't be loaded. */
  fallback: { body: "Gabriela also offers single sessions. You can see them all on our homepage.", cta: "See single sessions", href: "/#services" },
  back: "Back",
} as const;
