import { describe, expect, it } from "vitest";
import { optionsFor, stepDoneEvent } from "../formSteps";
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

  it.each(["pay_full", "three_payments", "deposit_later", "talk_first"])("records %s as a completed price step, with the choice", (choice) => {
    expect(stepDoneEvent(step("budget"), { budget: choice, want_by_april: "private words" })).toEqual({
      name: "lp_step_completed",
      props: { step: "budget", step_number: 5, choice },
    });
  });

  it("keeps lp_not_now for out of budget, with the reason", () => {
    expect(stepDoneEvent(step("budget"), { budget: "out_of_budget" })).toEqual({ name: "lp_not_now", props: { reason: "out_of_budget" } });
  });

  it("leaves the last step to lp_application_submitted, which waits for the save", () => {
    expect(stepDoneEvent(step("birth"), {})).toBeNull();
  });
});

describe("optionsFor", () => {
  const budget = step("budget").fields[0];
  if (budget.kind !== "choice") throw new Error("budget must be a choice");

  it("fills in the instalment wording", () => {
    const three = optionsFor(budget, "Three payments of $199 ($597 in total)").find((o) => o.value === "three_payments");
    expect(three?.label).toBe("Three payments of $199 ($597 in total)");
  });
  it("hides three payments where there are none, and never shows a placeholder", () => {
    const options = optionsFor(budget, null);
    expect(options.map((o) => o.value)).toEqual(["pay_full", "deposit_later", "talk_first", "out_of_budget"]);
    expect(JSON.stringify(options)).not.toContain("{instalments}");
  });
});
