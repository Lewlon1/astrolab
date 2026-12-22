import { describe, expect, it } from "vitest";
import { stepDoneEvent } from "../formSteps";
import { STEPS } from "@/content/apply/application";

const step = (id: string) => STEPS.find((s) => s.id === id)!;

describe("stepDoneEvent", () => {
  it("records each text step with its number, never the answer", () => {
    expect(stepDoneEvent(step("april"), { want_by_april: "private words" })).toEqual({
      name: "lp_step_completed",
      props: { step: "april", step_number: 3 },
    });
    expect(stepDoneEvent(step("repeats"), { keeps_repeating: "private words" })).toEqual({
      name: "lp_step_completed",
      props: { step: "repeats", step_number: 4 },
    });
  });

  it("records a yes to the price", () => {
    expect(stepDoneEvent(step("budget"), { budget: "yes" })).toEqual({
      name: "lp_step_completed",
      props: { step: "budget", step_number: 5 },
    });
  });

  it("keeps lp_not_now for 'Not right now'", () => {
    expect(stepDoneEvent(step("budget"), { budget: "not_now" })).toEqual({ name: "lp_not_now", props: {} });
  });

  it("leaves the last step to lp_application_submitted, which waits for the save", () => {
    expect(stepDoneEvent(step("birth"), {})).toBeNull();
  });
});
