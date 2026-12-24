// DRAFT — Gabs to rewrite in her voice
// The application (Acquisition Bible v3 section 4): after one tap (FIT_STEP),
// first name, email + consent, then three steps: what they want different by April (and what
// keeps repeating), how they'd like to pay, and birth date and place (time optional). After it, the Cal.com calendar shows inline.
// Server validation reads this file too, so ids and kinds are the contract between
// the form and /api/apply.

/** Extra explanation behind an info button next to a field's label. */
export type Tip = { buttonLabel: string; text: string };

export type Option = {
  value: string;
  /** `{instalments}` is filled from offer.ts; the option is hidden in a market that has none. */
  label: string;
  /** Label in the admin, when the form's label holds a placeholder. */
  adminLabel?: string;
};

export type Question =
  | { id: string; kind: "text"; label: string; hint?: string; required: boolean; maxLength: number; autoComplete?: string }
  | { id: string; kind: "textarea"; label: string; hint?: string; required: boolean; maxLength: number }
  | { id: string; kind: "date"; label: string; hint?: string; required: boolean; maxLength: number }
  | { id: string; kind: "time"; label: string; hint?: string; tip?: Tip; required: boolean; maxLength: number }
  | {
      id: string;
      kind: "choice";
      label: string;
      hint?: string;
      /** Label in the admin, when the form's label holds a placeholder. */
      adminLabel?: string;
      required: boolean;
      options: Option[];
      /** Values no longer offered: still accepted and shown, for old leads and pages opened before a deploy. */
      retiredOptions?: Option[];
    };

/** One screen of the form. A step with one field uses the field's label as its heading. */
export type Step = { id: string; title?: string; hint?: string; fields: Question[] };

/**
 * The first screen, before the email: one tap, so starting costs nothing.
 * Kept out of STEPS because it comes before the email; still validated with QUESTIONS.
 */
export const FIT_STEP: Step = {
  id: "fit",
  fields: [
    {
      id: "fit",
      kind: "choice",
      label: "Which sounds more like you?",
      required: true,
      options: [
        { value: "results_gap", label: "I've done the work, but my results aren't matching my expectations" },
        { value: "copied_routines", label: "I copy other people's routines and habits, and I can't keep them up however hard I try" },
        { value: "lose_motivation", label: "I set a goal, then lose the motivation as the year goes on" },
        { value: "discipline", label: "Discipline with my own goals has always been a struggle, and I want different results this year" },
      ],
    },
  ],
};

/** The value on the price question that ends the form and offers the paid single sessions instead. */
export const OUT_OF_BUDGET = "out_of_budget";
/** What ended the form before OUT_OF_BUDGET ("Not right now"). Only on older leads. */
export const NOT_NOW = "not_now";

export const STEPS: Step[] = [
  {
    id: "april",
    title: "Your goal",
    fields: [
      {
        id: "want_by_april",
        kind: "textarea",
        label: "What do you want to be different by April?",
        hint: "A sentence or two is plenty.",
        required: true,
        maxLength: 1000,
      },
      {
        id: "keeps_repeating",
        kind: "textarea",
        label: "What keeps repeating, however hard you try?",
        hint: "Optional. In love, at work or in how you treat yourself. Whatever comes to mind first.",
        required: false,
        maxLength: 1000,
      },
    ],
  },
  {
    id: "budget",
    fields: [
      {
        id: "budget",
        kind: "choice",
        // {price} is filled from offer.ts for the market.
        label: "The Q1 Lab is {price}. What would suit you?",
        adminLabel: "How they'd like to pay",
        // Says what the price covers: most people who said "Not right now" hadn't reached the offer
        // section below. Keep in line with OFFER.inclusions.
        hint: "It covers your chart preparation, four private 90-minute video sessions with Gabriela from January to March, 12 weekly check-ins, your Q1 sky calendar, and a 30-minute call at the start and at the end.",
        required: true,
        options: [
          { value: "pay_full", label: "Pay in full" },
          { value: "three_payments", label: "{instalments}", adminLabel: "Three payments" },
          // In line with the deposit answer in faq.ts.
          { value: "deposit_later", label: "Hold my place with a 25% deposit and start later" },
          { value: "talk_first", label: "Talk to Gabriela before I decide" },
          { value: OUT_OF_BUDGET, label: "It's out of my budget" },
        ],
        retiredOptions: [
          { value: "yes", label: "Yes" },
          { value: NOT_NOW, label: "Not right now" },
        ],
      },
    ],
  },
  {
    id: "birth",
    title: "Your birth date and place",
    hint: "Gabriela looks at your chart before the discovery call. An approximate time is fine; if you don't know it at all, leave it blank and you'll work it out together.",
    fields: [
      { id: "birth_date", kind: "date", label: "Date of birth", required: true, maxLength: 10 },
      { id: "birth_place", kind: "text", label: "Town/city and country of birth", required: true, maxLength: 120 },
      {
        id: "birth_time",
        kind: "time",
        label: "Time of birth",
        tip: {
          buttonLabel: "Why your time of birth matters",
          text: "Your birth time sets your rising sign and the houses in your chart, so it makes your reading more personal. An approximate time works too.",
        },
        required: false,
        maxLength: 5,
      },
    ],
  },
];

/** Every field, in order. */
export const QUESTIONS: Question[] = [FIT_STEP, ...STEPS].flatMap((s) => s.fields);

export const APPLICATION_UI = {
  title: "Book your free discovery call",
  stepLabel: "Step {n} of {total}",
  nameLabel: "First name",
  emailLabel: "Email",
  emailPlaceholder: "you@example.com",
  consent: {
    before: "Email me about the Q1 Lab, my application and Gabriela's single sessions. Unsubscribe at any time. ",
    linkLabel: "Privacy notice",
    after: ".",
  },
  continue: "Continue",
  back: "Back",
  submit: "Pick a time",
  submitting: "Sending…",
  saving: "Saving…",
  doneTitle: "Thank you. Now pick a time.",
  doneBody: "Choose a time for your free discovery call with Gabriela.",
  calendarLabel: "Booking calendar for the discovery call",
  bookFallback: "Calendar not loading? Open the booking page",
  errors: {
    name: "Enter your first name.",
    email: "Enter an email address, like name@example.com.",
    consent: "Tick the box so we can email you about your application.",
    required: "Answer this question to continue.",
    tooLong: "Shorten this answer to {max} characters or fewer.",
    choice: "Choose one of the options.",
    date: "Enter your full date of birth. You need to be 18 or over to book.",
    time: "Enter a time like 07:30, or leave it blank.",
    generic: "Something went wrong. Please try again.",
    rateLimited: "Too many attempts. Wait a few minutes, then try again.",
  },
} as const;

/** NEEDS LEGAL REVIEW: draft consent wording. Bump when it changes meaning. Stored with each partial lead. */
export const APPLY_CONSENT_VERSION = "2026-12-24.v2";

/**
 * Versions whose wording covers emails about Gabriela's single sessions. 2026-11-13.v1 only
 * covered the Q1 Lab and the application, so it must never be added.
 */
const SINGLE_SESSION_VERSIONS: readonly string[] = ["2026-12-24.v2"];
export const coversSingleSessions = (version: unknown): boolean =>
  typeof version === "string" && SINGLE_SESSION_VERSIONS.includes(version);
