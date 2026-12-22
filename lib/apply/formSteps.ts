// What to record when a visitor finishes a question step of the /apply form. Step 1
// (lp_fit_answered), step 2 (lp_email_captured) and the last step (lp_application_submitted,
// once the server has saved it) have their own events. Never carries an answer.
import { NOT_NOW, STEPS, type Step } from "@/content/apply/application";

/** Steps before STEPS: the one-tap question and the email. */
export const STEPS_BEFORE = 2;

export type StepDoneEvent =
  | { name: "lp_not_now"; props: Record<string, never> }
  | { name: "lp_step_completed"; props: { step: string; step_number: number } };

export function stepDoneEvent(step: Step, answers: Record<string, string>): StepDoneEvent | null {
  // Finishing the price step any other way than "Not right now" means a yes.
  if (step.id === "budget" && answers.budget === NOT_NOW) return { name: "lp_not_now", props: {} };
  const index = STEPS.findIndex((s) => s.id === step.id);
  if (index === STEPS.length - 1) return null;
  return { name: "lp_step_completed", props: { step: step.id, step_number: index + 1 + STEPS_BEFORE } };
}
