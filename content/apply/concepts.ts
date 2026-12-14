// DRAFT — Gabs to rewrite in her voice
// Since 9 Dec 2026 every ad shows the one default hero (heroFor below): /apply/us is the
// single landing page. The ad's `?c=` key is still read and recorded, so the readout can
// tell which ad brought each visitor. c1–c5 are kept for reference, not shown.
// Originally: one hero per ad concept, so the page repeated the promise of the ad.
// Headlines are each concept's hook 1 from Acquisition Bible v3 section 5, except c2:
// its hooks name Gabs's training, which waits on the credential wording (OQ 5), so it
// uses hook 3. Rules (Hard rule 4): no "Are you…?" personal-attribute hooks, no
// outcome promises, no "accurate"/"best", no destiny language.

export type Hero = {
  /** Optional small label above the headline. */
  kicker?: string;
  headline: string;
  /** Optional end of the headline, set in italic accent colour. */
  emphasis?: string;
  subhead: string;
  /** Optional second paragraph under the subhead. */
  body?: string;
  /** First proof line, shown under the button. */
  proof: string;
};

export const CONCEPT_KEYS = ["c1", "c2", "c3", "c4", "c5"] as const;
export type ConceptKey = (typeof CONCEPT_KEYS)[number] | "default";

const PROOF = "Led by Gabriela, founder of The Astro Psyche Lab. Limited places, offered at her discretion.";

export const CONCEPTS: Record<ConceptKey, Hero> = {
  // Default: short welcome, changed 9 Dec 2026 at Lewis's request (the discipline headline read
  // as wordy). "Investing in yourself pays off" was left out: it's an outcome promise (Hard rule 4).
  // 12 Dec 2026: kicker, subhead and body are Lewis's copy, used in full. The credential
  // ("trained psychotherapist & astrologer") lives in the bio only (CREDENTIAL in proof.ts),
  // so the hero doesn't frame the offer as therapy.
  default: {
    kicker: "Your Q1 experiment for 2027",
    headline: "Welcome to the Lab.",
    emphasis: "Where astrology and psychology meet.",
    subhead:
      "90 days of self-discovery, habit restructuring and intentional action. An opportunity to understand yourself differently, rethink your routines and build habits that support the life you're working towards.",
    body: "Through a personalized framework combining astrology and psychology, we'll explore what drives you, identify patterns that hold you back and develop a more sustainable approach to discipline.",
    proof: PROOF,
  },
  // C1 · The Hypothesis
  c1: {
    headline: "Your birth chart isn't a prediction. It's a hypothesis.",
    subhead:
      "The Q1 Lab gives you 90 days to test it: four sessions with Gabriela, January to March, and a weekly tracker of what you notice.",
    proof: PROOF,
  },
  // C2 · The Notebook (see the note at the top)
  c2: {
    headline: "Your chart doesn't cause anything. That's exactly why it's useful.",
    subhead:
      "Gabriela reads a chart as a set of questions about your patterns. The Q1 Lab gives you 90 days to work through them, January to March.",
    proof: PROOF,
  },
  // C3 · The Pattern
  c3: {
    headline: "You know why you do it. You still do it.",
    subhead:
      "The Q1 Lab looks at the pattern you keep repeating, in love or at work, through your Moon and Venus. Then you test one change over 90 days.",
    proof: PROOF,
  },
  // C4 · The Slow Quarter
  c4: {
    headline: "Early 2027 is a slow quarter in the sky. Use it.",
    subhead:
      "January to March is a good time to study one pattern before you act in April. Four sessions with Gabriela, timed to the sky.",
    proof: PROOF,
  },
  // C5 · The Private Room
  c5: {
    headline: "One chart. Four sessions. Ninety days.",
    subhead: "Unhurried hours inside your own chart with Gabriela, from January to March, with the price stated plainly below.",
    proof: PROOF,
  },
};

/** The hero for a visit. Always the default: every ad lands on the same page. */
export function heroFor(): Hero {
  return CONCEPTS.default;
}

/** Maps a raw `?c=` value to a known concept key. Anything unknown is "default". */
export function resolveConcept(raw: unknown): ConceptKey {
  const v = Array.isArray(raw) ? raw[0] : raw;
  if (typeof v !== "string") return "default";
  const key = v.trim().toLowerCase();
  return (CONCEPT_KEYS as readonly string[]).includes(key) ? (key as ConceptKey) : "default";
}
