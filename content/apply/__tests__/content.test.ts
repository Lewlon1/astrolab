import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONCEPTS, CONCEPT_KEYS, heroFor, resolveConcept } from "../concepts";
import { FAQ } from "../faq";
import { FIT_STEP, NOT_NOW, OUT_OF_BUDGET, QUESTIONS, STEPS } from "../application";
import { CREDENTIAL, HERO_CREDENTIAL } from "../proof";
import { OFFER } from "../offer";

const DIR = join(__dirname, "..");
const FILES = readdirSync(DIR).filter((f) => f.endsWith(".ts"));

// Hard rule 4. Matched case-insensitively on whole words.
const BANNED = [
  /\btherap(y|ies|ist|ists|eutic)\b/i,
  /\bheal(s|ed|ing)?\b/i,
  /\btreatments?\b/i,
  /\bcures?\b/i,
  /\baccurate(ly)?\b/i,
  /\baccuracy\b/i,
  /\bbest\b/i,
  /\bguarantee(s|d)?\b/i,
  /\bdestin(y|ed)\b/i,
  /\bchosen one\b/i,
  /\bspots? left\b/i,
  /\bjoined today\b/i,
];

// The only places a banned word may appear: the FAQ question people search for,
// and Gabs's two credential lines (who she is, not a claim about the offer).
// The FAQ answer naming Gabs's training uses the word too (wording given by Lewis, 7 Dec 2026).
const THERAPY_FAQ = FAQ.find((f) => f.id === "what-kind-of-work")!;
const ALLOWED_LINES = [THERAPY_FAQ.q, THERAPY_FAQ.a, CREDENTIAL, HERO_CREDENTIAL].filter((l): l is string => Boolean(l));

/** Removes allowed strings, then the file's comments, so only shipped copy is checked. */
function shippedText(src: string): string {
  let out = src;
  for (const s of ALLOWED_LINES) out = out.split(JSON.stringify(s).slice(1, -1)).join("");
  return out
    .split("\n")
    .filter((line) => !line.trim().startsWith("//"))
    .join("\n");
}

describe("content/apply", () => {
  it.each(FILES)("%s starts with the DRAFT banner", (file) => {
    const src = readFileSync(join(DIR, file), "utf8");
    expect(src.startsWith("// DRAFT — Gabs to rewrite in her voice")).toBe(true);
  });

  it.each(FILES)("%s has no banned words (Hard rule 4)", (file) => {
    const text = shippedText(readFileSync(join(DIR, file), "utf8"));
    for (const re of BANNED) expect(text, `${file} matches ${re}`).not.toMatch(re);
  });

  it("the credential line stays hidden until its wording is agreed (OQ 5)", () => {
    // When it is set again it must read as background, not a claim about the offer.
    if (CREDENTIAL !== null) expect(CREDENTIAL).toMatch(/background/i);
    else expect(CREDENTIAL).toBeNull();
  });

  it("the hero credential describes Gabriela, not the offer", () => {
    expect(HERO_CREDENTIAL).toMatch(/Gabriela, a trained psychotherapist/);
    expect(HERO_CREDENTIAL).toContain("10+ years");
    expect(HERO_CREDENTIAL).not.toMatch(/\btherapy\b|\bsessions?\b|\bLab\b/i);
  });

  it("no hero asks about a personal attribute", () => {
    for (const k of ["default", ...CONCEPT_KEYS] as const) {
      expect(CONCEPTS[k].headline).not.toMatch(/^\s*(are|do|is) you\b/i);
    }
  });

  it("every ad shows the one default hero", () => {
    expect(heroFor()).toBe(CONCEPTS.default);
  });

  it("resolves concept keys and falls back to default", () => {
    expect(resolveConcept("c2")).toBe("c2");
    expect(resolveConcept(" C3 ")).toBe("c3");
    expect(resolveConcept(["c4", "c1"])).toBe("c4");
    expect(resolveConcept("c9")).toBe("default");
    expect(resolveConcept(undefined)).toBe("default");
  });

  it("FAQ has the four required questions", () => {
    const ids = FAQ.map((f) => f.id);
    expect(ids).toEqual(expect.arrayContaining(["what-kind-of-work", "birth-time", "the-call", "not-for-me"]));
  });

  it("the form starts with a one-tap question, before the email", () => {
    expect(FIT_STEP.fields).toHaveLength(1);
    expect(FIT_STEP.fields[0]).toMatchObject({ id: "fit", kind: "choice", required: true });
    expect(QUESTIONS[0].id).toBe("fit");
  });

  it("the price question offers four ways forward and one way out, and its label carries the price", () => {
    const budget = QUESTIONS.find((q) => q.id === "budget");
    expect(budget).toMatchObject({ kind: "choice", required: true });
    if (budget?.kind !== "choice") throw new Error("budget must be a choice");
    expect(budget.options.map((o) => o.value)).toEqual(["pay_full", "three_payments", "deposit_later", "talk_first", OUT_OF_BUDGET]);
    // Old answers keep their meaning, and are never offered again.
    expect(budget.retiredOptions).toEqual([{ value: "yes", label: "Yes" }, { value: NOT_NOW, label: "Not right now" }]);
    expect(budget.label).toContain("{price}");
  });

  it("the price question says what the price covers, in line with the offer and the FAQ", () => {
    const budget = QUESTIONS.find((q) => q.id === "budget");
    if (budget?.kind !== "choice") throw new Error("budget must be a choice");
    // One phrase per OFFER inclusion, so a dropped or added inclusion fails here.
    const covered = ["chart preparation", "30-minute call at the start", "sky calendar", "four private 90-minute", "12 weekly check-ins", "at the end"];
    expect(covered).toHaveLength(OFFER.inclusions.length);
    for (const phrase of covered) expect(budget.hint).toContain(phrase);
    expect(budget.options.find((o) => o.value === "deposit_later")?.label).toContain("25% deposit");
    expect(FAQ.some((f) => f.a.includes("25% deposit"))).toBe(true);
  });

  it("application steps: goal (with what repeats, optional), price, birth date and place", () => {
    expect(STEPS.map((st) => st.id)).toEqual(["april", "budget", "birth"]);
    expect(STEPS[0].fields.map((f) => f.id)).toEqual(["want_by_april", "keeps_repeating"]);
    expect(QUESTIONS.find((q) => q.id === "want_by_april")).toMatchObject({ kind: "textarea", required: true });
    expect(QUESTIONS.find((q) => q.id === "keeps_repeating")).toMatchObject({ kind: "textarea", required: false });
    expect(QUESTIONS.find((q) => q.id === "birth_date")).toMatchObject({ kind: "date", required: true });
    expect(QUESTIONS.find((q) => q.id === "birth_place")).toMatchObject({ required: true });
    expect(QUESTIONS.find((q) => q.id === "birth_time")).toMatchObject({ kind: "time", required: false });
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
  });

  it("no placeholder copy ships", () => {
    for (const file of FILES) {
      const text = shippedText(readFileSync(join(DIR, file), "utf8"));
      expect(text, file).not.toMatch(/\bTODO\b|\bTBC\b|coming soon/i);
    }
  });

  it("both markets have a price", () => {
    expect(OFFER.price.uk.full).toMatch(/^£\d/);
    expect(OFFER.price.us.full).toMatch(/^\$\d/);
  });

  it("the banned-word check catches a violation", () => {
    expect(shippedText('const x = "This is therapy for you";')).toMatch(BANNED[0]);
    expect(shippedText('// a comment about therapy')).not.toMatch(BANNED[0]);
  });
});
