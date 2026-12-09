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

/** Short facts under the headline. `{price}` and `{cap}` are filled from offer.ts. */
export const OFFER_LINE = {
  call: "Free 20-minute call",
  noPayment: "No payment today",
  program: "The Q1 Lab {price} · 4 private sessions",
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
  title: "Book your free 20-minute call",
  intro: "A few quick questions, then pick a time. No payment today.",
} as const;

export const CALL = {
  eyebrow: "What happens on the call",
  title: "Twenty minutes on video, with Gabriela herself",
  steps: [
    { title: "Introductions", body: "You meet Gabriela and tell her the goal you want to be different this year." },
    {
      title: "How the method works",
      body: "How astrology and psychology work together in the Lab, and what each one brings to your goal.",
    },
    {
      title: "Your Q1, mapped from your chart",
      body: "Gabriela will already have your chart. She walks you through what 90 days together would look like, step by step, for the change you're after. Then you decide together if it fits.",
    },
  ],
  cta: "Book your free call",
} as const;

export const PROBLEM = {
  eyebrow: "What Gabriela hears most in sessions",
  quote: "“I've tried every routine that works for everyone else. Why won't it stick for me?”",
  body: [
    "Because it was built for someone else. The reason is rarely effort, and it isn't discipline. It's a pattern of your own, often a story about yourself you still believe, and a plan that ignores it won't hold past February.",
  ],
  question: "So the first question Gabriela asks is: what would you have to stop believing about yourself to reach this goal?",
  after: "Most people go quiet.",
} as const;

export const METHOD = {
  eyebrow: "The Astro Psyche Lab method",
  title: "Three questions, worked through in order",
  rows: [
    { word: "Why", line: "Why you still believe it.", source: "Psychology", body: "What the story protects you from, and what it costs you now." },
    { word: "Where", line: "Where it shows up.", source: "Your chart", body: "The chart is the map: it shows where the pattern sits and when it tends to come up." },
    { word: "How", line: "How you change it.", source: "90 days with Gabriela", body: "Knowing isn't enough. You test one change from January to March, before it runs 2027 for you." },
  ],
} as const;

/** Shown under the price in the offer block. */
export const PAY_AFTER_CALL = "You only pay if you both agree on the call that it fits.";

export const NO_PRESSURE = {
  eyebrow: "No pressure",
  title: "The call is free, and it isn't a sales pitch",
  body: "You'll leave with one clear idea of what's been in the way, whether you join or not.",
} as const;

export const FINAL = {
  title: "Don't let the same story run 2027",
  body: "Book a free 20-minute call. You'll both see if it's the right fit.",
  cta: "Book your free call",
} as const;

export const STICKY = { cta: "Book your free call" } as const;

/** "Not right now" on the price question: keep the person with the free Lab instead. */
export const NOT_NOW = {
  title: "That's fair. Start with the free Lab instead.",
  body: "Draw your card and see your chart, free. You'll hear first when the next Q1 Lab group opens.",
  cta: "Open the free Lab",
  href: "/lab?src=ad",
  back: "Back",
} as const;
