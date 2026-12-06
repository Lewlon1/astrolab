"use client";

// Top of the page, as in the mockup: who → headline matched to the ad → one line on the
// programme → short offer facts (free call first, price as a qualifier) → video.
// The booking quiz follows straight after it in VariantA.
import Image from "next/image";
import type { Hero as HeroCopy } from "@/content/apply/concepts";
import { OFFER_LINE, WHO } from "@/content/apply/landing";
import { OFFER, type Market } from "@/content/apply/offer";
import Video from "./Video";

export default function LandingHero({ hero, market }: { hero: HeroCopy; market: Market }) {
  const facts = [OFFER_LINE.noPayment, OFFER_LINE.program.replace("{price}", OFFER.price[market].full), OFFER.cap].filter(
    (f): f is string => Boolean(f),
  );
  return (
    <section aria-labelledby="lp-hero-title" className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Image
          src={WHO.photo.src}
          alt={WHO.photo.alt}
          width={44}
          height={44}
          className="h-11 w-11 flex-none rounded-full object-cover object-[50%_30%]"
        />
        <p className="m-0 flex flex-col leading-tight">
          <span className="font-fraunces text-[17px] font-medium text-deepBrown">{WHO.name}</span>
          <span className="text-[14px] text-midBrown">{WHO.role}</span>
        </p>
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
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 font-dm-mono text-[13px] text-deepBrown">
        <li className="font-medium text-coral2">{OFFER_LINE.call}</li>
        {facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <Video />
    </section>
  );
}
