// DRAFT — Gabs to rewrite in her voice
// Copy for the /apply page layout taken from the "Why · Where · How" mockup
// (docs/prototypes/why-where-how-landing.html): video at the top, the booking quiz above
// the fold, then the call, who it's for, the problem, the method, the offer, proof, FAQ.
// Offer facts (price, places, call length, dates) come from offer.ts, never from here.
// Gabs's credential is left out until its wording is agreed (OQ 5).

export const WHO = {
  name: "Gabs",
  role: "Founder, The Astro Psyche Lab",
  photo: { src: "/images/gabriela_door.jpg", alt: "Gabs" },
} as const;

/** Short facts under the headline. `{price}` and `{cap}` are filled from offer.ts. */
export const OFFER_LINE = {
  call: "Free 15-minute call",
  noPayment: "No payment today",
  program: "The Q1 Lab {price} · 4 private sessions",
} as const;

/**
 * The page video. While `src` is null the block is hidden on the live page and shows a
 * labelled placeholder only in QA mode (?v=a), so the layout can be checked.
 */
export const VIDEO = {
  src: null as string | null,
  /** WebVTT captions, same folder as the video. Needed because the video starts muted. */
  captions: null as string | null,
  poster: "/images/gabriela_door.jpg",
  length: "1:35",
  label: "Watch first",
  caption: "What happens before you book.",
  // Script: "Gabs — landing page video script (Q1 Lab)" doc, 6 Dec 2026. Vertical 9:16, about 1:35.
  placeholder: "Video goes here: Gabs, 9:16, about 1:35. Picks up where the ad stopped and ends pointing at the first question.",
} as const;

export const QUIZ = {
  eyebrow: "Start here",
  title: "Book your free 15-minute call",
  intro: "A few quick questions, then pick a time. No payment today.",
} as const;

export const CALL = {
  eyebrow: "What happens on the call",
  title: "Fifteen minutes on video, with Gabs herself",
  steps: [
    { title: "You tell her the goal", body: "The one you keep setting, or the one you reached that still feels empty." },
    {
      title: "She asks what might be in the way",
      body: "The pattern underneath. She'll have looked at your chart before the call.",
    },
    {
      title: "You decide together if the Q1 Lab fits",
      body: "If it isn't right for you, she'll say so and point you to what is.",
    },
  ],
  cta: "Book your free call",
} as const;

export const AVATARS = {
  eyebrow: "Who this is for",
  title: "Two kinds of people",
  items: [
    {
      title: "The same wall",
      body: "You've done the work on yourself. You know what you need to do. You set the same goal three Januaries in a row, and it still didn't move.",
    },
    {
      title: "Past the wall, still empty",
      body: "You reached the thing you wanted. The satisfaction you expected still hasn't arrived, and you can't say why.",
    },
  ],
} as const;

export const PROBLEM = {
  eyebrow: "What Gabs hears most",
  quote: "“I know exactly what I need to do. I just don't do it.”",
  body: [
    "The reason is rarely effort, and it isn't discipline. It's a story about yourself that isn't true, but you still believe it. Usually it's the one you're sure you've already worked through.",
  ],
  question: "So the first question Gabs asks is: what would you have to stop believing about yourself to reach this goal?",
  after: "Most people go quiet.",
} as const;

export const METHOD = {
  eyebrow: "The Astro Psyche Lab method",
  title: "Three questions, worked through in order",
  rows: [
    { word: "Why", line: "Why you still believe it.", source: "Psychology", body: "What the story protects you from, and what it costs you now." },
    { word: "Where", line: "Where it shows up.", source: "Your chart", body: "The chart is the map: it shows where the pattern sits and when it tends to come up." },
    { word: "How", line: "How you change it.", source: "90 days with Gabs", body: "Knowing isn't enough. You test one change from January to March, before it runs 2027 for you." },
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
  body: "Book a free 15-minute call. You'll both see if it's the right fit.",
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
