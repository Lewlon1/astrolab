import { describe, expect, it } from "vitest";
import { buildCallPrep, callPrepText, readApplication } from "../callPrep";
import { CONCEPTS } from "@/content/apply/concepts";

const answers = {
  first_name: "Sam",
  which_sounds_like_you: "past_wall",
  want_by_april: "to stop saying yes to everything",
  keeps_repeating: "I over-give at work",
  birth_date: "1990-03-14",
  birth_place: "Leeds",
};

describe("buildCallPrep", () => {
  it("is null for leads that never came through /apply", () => {
    expect(buildCallPrep({ name: "Jo" }, [])).toBeNull();
  });

  it("lays out the ad idea, card, answers and mirror in Gabs's order", () => {
    const p = buildCallPrep(
      { name: null, concept: "c3", market: "uk", utm_content: "ad07", experiment_id: "lp_r1", application: answers },
      [
        { type: "lp_email_captured", detail: { lab_card: "The Tower", sun_sign: "Pisces", moon_sign: "Leo" }, occurred_at: "2026-11-20T10:00:00Z" },
        { type: "lp_call_booked", detail: { time_zone: "Europe/London", start_time: "2026-11-24T17:00:00Z" }, occurred_at: "2026-11-20T10:05:00Z" },
      ],
    )!;
    expect(p).toMatchObject({
      name: "Sam",
      hook: CONCEPTS.c3.headline,
      ad: "ad07",
      price: "£429",
      card: "The Tower",
      sun: "Pisces",
      moon: "Leo",
      call: { timeZone: "Europe/London", startTime: "2026-11-24T17:00:00Z" },
    });
    expect(p.mirror).toBe(
      "So if I've got this right: you want to stop saying yes to everything, and what keeps getting in the way is I over-give at work.",
    );
    const text = callPrepText(p);
    expect(text).toContain("CALL PREP — Sam");
    expect(text).toContain("Drew on the page: The Tower · Sun Pisces · Moon Leo");
    expect(text).toContain("Born: 1990-03-14, time unknown, Leeds");
    expect(p.which).toBe("I got past the wall, and the satisfaction never arrived");
    expect(text).toContain("Sounds like: I got past the wall");
  });

  it("reads the notes fallback when lp_variants_v1.sql hasn't run", () => {
    const notes = `Application 2026-11-20T10:00:00.000Z\n${JSON.stringify(answers)}`;
    expect(readApplication({ name: null, notes })).toEqual(answers);
    expect(readApplication({ name: null, notes: "just a note" })).toBeNull();
    expect(buildCallPrep({ name: null, notes }, [])?.april).toBe(answers.want_by_april);
  });
});
