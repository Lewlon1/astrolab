// DRAFT — Gabs to rewrite in her voice
// NEEDS LEGAL REVIEW: draft wording, not legal advice.

/** Privacy page section for the Q1 Lab booking form on /apply. Keep it true to what the form saves. */
export const APPLY_PRIVACY_SECTION = {
  heading: "The Q1 Lab booking form",
  intro: "This section covers what we keep when you give us your email address on a Q1 Lab page.",
  items: [
    {
      title: "What we store",
      body: "Your first name, your email address and your answers to the form. Once you have given your email, each answer is saved when you move to the next question, even if you don't finish the form. If you go on to book, that includes your birth details and your booking. We also keep which ad or link brought you, and what you did on the page, such as the sections you reached.",
    },
    {
      title: "Why",
      body: "To prepare for your call, and so Gabriela can email you about the Q1 Lab, your application and her single sessions. If you gave us your email before we added single sessions, she only emails you about the Q1 Lab and your application. You can unsubscribe at any time.",
    },
    {
      title: "Where",
      body: "In our database provider (Supabase). Access is limited to the people who run the Lab.",
    },
    {
      title: "How long",
      body: "Until you ask us to delete it. Email us and we will remove it.",
    },
  ],
} as const;
