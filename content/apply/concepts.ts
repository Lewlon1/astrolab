// DRAFT — Gabs to rewrite in her voice
// One hero per ad concept. The ad's `?c=` key picks the hero, so the page repeats
// the promise of the ad that sent the click. Unknown or missing keys use `default`.
// Headlines are each concept's hook 1 from Acquisition Bible v3 section 5, except c2:
// its hooks name Gabs's training, which waits on the credential wording (OQ 5), so it
// uses hook 3. Rules (Hard rule 4): no "Are you…?" personal-attribute hooks, no
// outcome promises, no "accurate"/"best", no destiny language.

export type Hero = {
  headline: string;
  /** Optional end of the headline, set in italic accent colour. */
  emphasis?: string;
  subhead: string;
  /** First proof line, shown under the button. */
  proof: string;
};

export const CONCEPT_KEYS = ["c1", "c2", "c3", "c4", "c5"] as const;
export type ConceptKey = (typeof CONCEPT_KEYS)[number] | "default";

const PROOF = "Led by Gabriela, founder of The Astro Psyche Lab. Ten places in the January cohort.";

export const CONCEPTS: Record<ConceptKey, Hero> = {
  // Default: written to match the one-tap question (done the work, copied routines, lost
  // motivation, discipline). Changed 8 Dec 2026, wording direction from Lewis: discipline aimed at the
  // wrong goal or habits is still useless at Lewis's request; it no longer repeats the
  // ads' shared body line word for word.
  default: {
    headline: "It was never about discipline.",
    emphasis: "It was about pouring it into the wrong container.",
    subhead:
      "Discipline spent on the wrong goal, or on habits built for someone else, still gets you nowhere. Ninety days with Gabriela to find what fits you: psychology for the pattern behind your goal, your chart for where it shows up, and four private sessions to change it.",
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

/** Maps a raw `?c=` value to a known concept key. Anything unknown is "default". */
export function resolveConcept(raw: unknown): ConceptKey {
  const v = Array.isArray(raw) ? raw[0] : raw;
  if (typeof v !== "string") return "default";
  const key = v.trim().toLowerCase();
  return (CONCEPT_KEYS as readonly string[]).includes(key) ? (key as ConceptKey) : "default";
}
