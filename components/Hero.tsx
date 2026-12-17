"use client";

import { useState } from "react";
import LangText from "@/components/LangText";
import { useLang } from "@/context/LangContext";
import EnvelopePenArt from "@/components/EnvelopePenArt";
import WelcomeLetterModal from "@/components/WelcomeLetterModal";
import LevitatingStrip from "@/components/LevitatingStrip";
import DeckPeek from "@/components/DeckPeek";
import { track } from "@/lib/analytics/track";
import { getEditorialDate, type EditorialDate } from "@/lib/editorialDate";

type Props = {
  editorialDate?: EditorialDate;
};

export default function Hero({ editorialDate }: Props) {
  const ed = editorialDate ?? getEditorialDate();
  const coverEn = `Cover Story · Issue ${ed.issueNum}`;
  const coverEs = `Portada · Número ${ed.issueNum}`;

  const { lang } = useLang();
  const [letterOpen, setLetterOpen] = useState(false);
  // When opened from the envelope mock-up, the letter unfolds on its own.
  const [autoUnfold, setAutoUnfold] = useState(false);

  // The letter is opt-in (envelope below). It used to auto-open on first visit,
  // which put a modal — stacked on the cookie banner — between an Instagram
  // visitor and any explanation of what the Lab offers.

  const handleEnter = () => {
    setLetterOpen(false);
    setAutoUnfold(false);
    try {
      window.localStorage.setItem("apl.welcome.dismissed", "true");
    } catch {
      // noop
    }
  };

  const handleReopen = () => {
    setAutoUnfold(true);
    setLetterOpen(true);
    track("interaction", "welcome_letter_open");
  };

  return (
    <section
      className="px-6 md:px-14 pt-12 md:pt-20 pb-16 md:pb-24"
      style={{ borderBottom: "1px solid var(--ed-rule)" }}
    >
      <div className="max-w-[1280px] mx-auto">
        {/* 1. Cover Story dateline (top) */}
        <div
          className="font-dm-mono uppercase text-center mb-10 md:mb-14"
          style={{
            fontSize: 11,
            letterSpacing: "0.28em",
            color: "var(--ed-rust)",
          }}
        >
          <LangText en={coverEn} es={coverEs} />
        </div>

        {/* 2. Headline + what this is, who it is for, from what price */}
        <h1
          className="font-fraunces text-center m-0"
          style={{
            fontSize: "clamp(56px, 11vw, 124px)",
            fontWeight: 300,
            lineHeight: 0.92,
            letterSpacing: "-0.04em",
            color: "var(--ed-ink)",
          }}
        >
          <LangText
            en={
              <>
                Your chart
                <br />
                is a{" "}
                <em
                  style={{
                    fontStyle: "italic",
                    color: "var(--ed-rust)",
                  }}
                >
                  map.
                </em>
              </>
            }
            es={
              <>
                Tu carta
                <br />
                es un{" "}
                <em
                  style={{
                    fontStyle: "italic",
                    color: "var(--ed-rust)",
                  }}
                >
                  mapa.
                </em>
              </>
            }
          />
        </h1>
        <h2
          className="font-instrument text-center m-0 mt-5"
          style={{
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: "clamp(24px, 3.5vw, 38px)",
            color: "var(--ed-ink-soft)",
            lineHeight: 1.1,
            letterSpacing: "-0.01em",
          }}
        >
          <LangText en="Let's read it together." es="Leámoslo juntas." />
        </h2>
        <p
          className="font-spectral text-center mx-auto mt-6 mb-8"
          style={{
            maxWidth: 560,
            fontSize: "clamp(16px, 2vw, 18px)",
            lineHeight: 1.6,
            color: "var(--ed-ink-soft)",
          }}
        >
          <LangText
            en="Astrology readings with Gabriela, a psychotherapist with 10+ years in practice. Your patterns, relationships and timing — in English or Spanish. From €25."
            es="Lecturas de astrología con Gabriela, psicoterapeuta con más de 10 años de práctica. Tus patrones, relaciones y momentos — en español o inglés. Desde 25 €."
          />
        </p>
        {/* 3. Primary path: choose a reading */}
        <div className="flex flex-col items-center gap-4 mb-14 md:mb-20">
          <div className="flex flex-wrap justify-center gap-3.5">
            {/* Analytics name kept from the old "Draw a Card" CTA for trend continuity. */}
            <a
              href="#tarot"
              data-analytics="cta_draw_card"
              className="font-dm-mono uppercase"
              style={{
                background: "var(--ed-ink)",
                color: "var(--ed-paper)",
                padding: "14px 26px",
                fontSize: 11,
                letterSpacing: "0.2em",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              <LangText en="Find your reading →" es="Encuentra tu lectura →" />
            </a>
            <a
              href="#founder"
              data-analytics="cta_meet_gabriela"
              className="font-dm-mono uppercase"
              style={{
                background: "transparent",
                color: "var(--ed-ink)",
                border: "1px solid var(--ed-ink)",
                padding: "14px 26px",
                fontSize: 11,
                letterSpacing: "0.2em",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              <LangText en="Meet Gabriela" es="Conoce a Gabriela" />
            </a>
          </div>
        </div>

        {/* 4. Unopened-letter mock-up — click to unfold the note (modal) */}
        <div className="mb-8 md:mb-10 flex justify-center">
          <button
            type="button"
            onClick={handleReopen}
            aria-label={
              lang === "en"
                ? "A note from the Founder to you — open it"
                : "Una nota de la fundadora para ti — ábrela"
            }
            className="apl-envelope group flex flex-col items-center"
            style={{
              background: "transparent",
              border: "none",
              padding: "8px 12px",
              cursor: "pointer",
            }}
          >
            {/* abstract envelope + pen illustration */}
            <span
              aria-hidden="true"
              className="apl-envelope-art block"
              style={{ lineHeight: 0 }}
            >
              <EnvelopePenArt width={172} />
            </span>

            {/* caption */}
            <span
              className="font-fraunces"
              style={{
                marginTop: 14,
                fontSize: "clamp(20px, 2.4vw, 26px)",
                fontWeight: 400,
                color: "var(--ed-ink)",
                lineHeight: 1.15,
                maxWidth: 280,
              }}
            >
              {lang === "en" ? (
                <>
                  A{" "}
                  <em style={{ fontStyle: "italic", color: "var(--ed-rust)" }}>
                    note
                  </em>{" "}
                  from the Founder to you
                </>
              ) : (
                <>
                  Una{" "}
                  <em style={{ fontStyle: "italic", color: "var(--ed-rust)" }}>
                    nota
                  </em>{" "}
                  de la fundadora para ti
                </>
              )}
            </span>

            {/* pill CTA */}
            <span
              className="apl-envelope-pill font-dm-mono uppercase"
              style={{
                marginTop: 14,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(63,85,96,.12)",
                border: "1px solid rgba(63,85,96,.3)",
                color: "var(--ed-sky)",
                borderRadius: 999,
                padding: "8px 18px",
                fontSize: 10,
                letterSpacing: "0.24em",
                fontWeight: 500,
              }}
            >
              <LangText en="Open the letter →" es="Abrir la carta →" />
            </span>
          </button>
        </div>

        <style>{`
          .apl-envelope-art {
            transform: rotate(-2deg);
            transition: transform 360ms cubic-bezier(.5,.05,.2,1);
          }
          .apl-envelope:hover .apl-envelope-art,
          .apl-envelope:focus-visible .apl-envelope-art {
            transform: rotate(-2deg) translateY(-5px) scale(1.03);
          }
          .apl-envelope-pill {
            transition: background 240ms ease, color 240ms ease, border-color 240ms ease;
          }
          .apl-envelope:hover .apl-envelope-pill,
          .apl-envelope:focus-visible .apl-envelope-pill {
            background: var(--ed-sky);
            color: var(--ed-paper);
            border-color: var(--ed-sky);
          }
          @media (prefers-reduced-motion: reduce) {
            .apl-envelope-art { transition: none; }
          }
        `}</style>

        {/* 2b. Levitating celestial strip — drifts L→R under the letter */}
        <div className="mb-12 md:mb-20">
          <LevitatingStrip />
        </div>

        <div className="flex justify-center mb-12 md:mb-16">
          <DeckPeek />
        </div>

        {/* 5. Big Jung pull-quote */}
        <blockquote
          className="m-0 mx-auto text-center mb-16 md:mb-24"
          style={{ maxWidth: 820 }}
        >
          <p
            className="font-fraunces m-0"
            style={{
              fontStyle: "italic",
              fontWeight: 300,
              fontSize: "clamp(34px, 5.2vw, 60px)",
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: "var(--ed-ink)",
            }}
          >
            <span style={{ color: "var(--ed-rust)" }}>&ldquo;</span>
            <LangText
              en="The privilege of a lifetime is to become who you truly are."
              es="El privilegio de una vida es convertirse en quien verdaderamente eres."
            />
            <span style={{ color: "var(--ed-rust)" }}>&rdquo;</span>
          </p>
          <div
            className="font-dm-mono uppercase mt-6"
            style={{
              fontSize: 11,
              letterSpacing: "0.28em",
              color: "var(--ed-text-mute)",
            }}
          >
            — C.G. Jung
          </div>
        </blockquote>
      </div>

      <WelcomeLetterModal
        isOpen={letterOpen}
        autoUnfold={autoUnfold}
        onEnter={handleEnter}
      />
    </section>
  );
}
