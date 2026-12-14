// DRAFT — Gabs to rewrite in her voice

export type FaqItem = { id: string; q: string; a: string; link?: { label: string; href: string } };

export const FAQ: FaqItem[] = [
  {
    id: "believe-astrology",
    q: "Do I need to believe in astrology?",
    a: "Not at all. You need to be open-minded and ready to work with a professional who happens to use astrology. Being at least astro-curious helps, but the Lab is built on a psychology framework, so the sessions are all about you: your patterns and strengths, brought together to work for your goals this year.",
  },
  {
    // The question must name the word people search for. This answer names Gabs's training:
    // wording given by Lewis on 7 Dec 2026, Gabs to confirm. It is allowed in the content test.
    id: "what-kind-of-work",
    q: "Is this therapy?",
    a: "No, it isn't a substitute for therapy. Gabriela is a trained psychotherapist, so the sessions feel like a safe, seen and productive space.",
  },
  {
    id: "birth-time",
    q: "Do I need my birth time?",
    a: "Yes, but an approximate time works too. Morning, afternoon or evening is enough: from a few questions, you can work out your chart ruler together.",
  },
  {
    id: "the-call",
    q: "What happens on the discovery call?",
    a: "Twenty minutes on video with Gabriela. You introduce yourselves, she explains how astrology and psychology work together in the Lab, and, with your chart already in front of her, she walks you through what your 90 days would look like. Then you both decide whether it fits. There's no hard sell.",
  },
  {
    id: "flexible-start",
    q: "What if I can't start in January?",
    a: "If you're ready to do the work but life is happening and January doesn't suit you, you can hold your place with a 25% deposit and arrange your 90 days to start later.",
  },
  {
    id: "not-for-me",
    q: "What if it isn't for me?",
    a: "If you're still interested in astrology and ready for a journey of self-discovery, the Lab has more introductory options for a gentler pace.",
    link: { label: "See everything at theastropsychelab.com", href: "https://theastropsychelab.com/?src=apply" },
  },
];
