"use client";

// Top of the page: Gabriela's face, a small label and her credential → headline → the ad's promise in one line →
// short offer facts (free discovery call first; the price sits in the offer block). The facts are
// hidden on phones, so the first question of the booking quiz fits on the first screen. The video sits under the booking quiz, and
// Gabriela's bio (LandingBio) sits after the testimonials (VariantA).
import Image from "next/image";
import type { Hero as HeroCopy } from "@/content/apply/concepts";
import { OFFER_LINE, WHO } from "@/content/apply/landing";
import { OFFER, type Market } from "@/content/apply/offer";
import { ABOUT, CREDENTIAL, HERO_CREDENTIAL } from "@/content/apply/proof";

export default function LandingHero({ hero }: { hero: HeroCopy; market: Market }) {
  const facts = [OFFER_LINE.program, OFFER.cap].filter((f): f is string => Boolean(f));
  return (
    <section aria-labelledby="lp-hero-title" className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        {/* The bio photo, zoomed to her face (she fills the lower middle of a tall photo). */}
        <div className="relative h-14 w-14 flex-none overflow-hidden rounded-full border-[1.5px] border-cardBorder">
          <Image
            src={WHO.photo.src}
            alt={WHO.photo.alt}
            width={ABOUT.photo.width}
            height={ABOUT.photo.height}
            sizes="160px"
            priority
            className="absolute left-[-92%] top-[-185%] h-auto w-[285%] max-w-none"
          />
        </div>
        <div className="flex flex-col gap-1">
          {hero.kicker && (
            <p className="m-0 font-dm-mono text-[13px] uppercase leading-[1.3] tracking-[0.12em] text-coral2">{hero.kicker}</p>
          )}
          <p className="m-0 text-[15px] font-medium leading-[1.35] text-deepBrown">{HERO_CREDENTIAL}</p>
        </div>
      </div>
      <h1
        id="lp-hero-title"
        className="m-0 font-fraunces text-[clamp(32px,7vw,50px)] font-medium leading-[1.08] tracking-[-0.01em] !text-deepBrown [text-wrap:balance]"
      >
        {hero.headline}
        {hero.emphasis && (
          <>
            {" "}
            <em className="font-heading italic text-coral2">{hero.emphasis}</em>
          </>
        )}
      </h1>
      <p className="m-0 max-w-[56ch] text-[17px] text-midBrown">{hero.subhead}</p>
      <ul className="m-0 hidden list-none flex-wrap gap-x-4 gap-y-1 p-0 font-dm-mono text-[13px] text-deepBrown sm:flex">
        <li className="font-medium text-coral2">{OFFER_LINE.call}</li>
        {facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </section>
  );
}

/** Gabriela's bio with her photo, placed after the testimonials. */
export function LandingBio() {
  return (
    <section aria-label={WHO.name}>
      <div className="flex items-start gap-4 sm:gap-6">
        <Image
          src={WHO.photo.src}
          alt={WHO.photo.alt}
          width={ABOUT.photo.width}
          height={ABOUT.photo.height}
          sizes="(min-width: 640px) 180px, 128px"
          className="h-auto w-[128px] flex-none rounded-[14px] border-[1.5px] border-cardBorder sm:w-[180px]"
        />
        <div className="flex flex-col gap-2">
          <p className="m-0 flex flex-col leading-tight">
            <span className="font-fraunces text-[24px] font-medium text-deepBrown sm:text-[28px]">{WHO.name}</span>
            <span className="text-[15px] text-midBrown">{WHO.role}</span>
          </p>
          <p className="m-0 max-w-[48ch] text-[16px] text-deepBrown">{ABOUT.body}</p>
          {CREDENTIAL && <p className="m-0 max-w-[48ch] text-[14px] text-midBrown">{CREDENTIAL}</p>}
        </div>
      </div>
    </section>
  );
}
