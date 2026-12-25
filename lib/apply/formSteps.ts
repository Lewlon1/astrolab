// What to record when a visitor finishes a question step of the /apply form. Step 1
// (lp_fit_answered), step 2 (lp_email_captured) and the last step (lp_application_submitted,
// once the server has saved it) have their own events. The only answer ever sent is the price
// question's fixed choice; free text never is.
import { OUT_OF_BUDGET, STEPS, type Option, type Question, type Step } from "@/content/apply/application";

/** Steps before STEPS: the one-tap question and the email. */
export const STEPS_BEFORE = 2;

export type StepDoneEvent =
  // The name dates from the "Not right now" answer; kept so before and after can be compared.
  | { name: "lp_not_now"; props: { reason: "out_of_budget" } }
  | { name: "lp_step_completed"; props: { step: string; step_number: number; choice?: string } };

export function stepDoneEvent(step: Step, answers: Record<string, string>): StepDoneEvent | null {
  if (step.id === "budget" && answers.budget === OUT_OF_BUDGET) return { name: "lp_not_now", props: { reason: "out_of_budget" } };
  const index = STEPS.findIndex((s) => s.id === step.id);
  if (index === STEPS.length - 1) return null;
  const props = { step: step.id, step_number: index + 1 + STEPS_BEFORE };
  return { name: "lp_step_completed", props: step.id === "budget" ? { ...props, choice: answers.budget } : props };
}

/** A choice question's options as shown in a market: instalments filled in, or left out when there are none. */
export function optionsFor(q: Extract<Question, { kind: "choice" }>, instalments: string | null): Option[] {
  return q.options.flatMap((o) => {
    if (!o.label.includes("{instalments}")) return [o];
    return instalments ? [{ ...o, label: o.label.replace("{instalments}", instalments) }] : [];
  });
}
