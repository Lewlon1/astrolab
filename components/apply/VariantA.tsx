"use client";

// Variant A — the "Why · Where · How" mockup layout (docs/prototypes/why-where-how-landing.html):
// Gabriela's bio and headline → booking quiz → video → what happens on the call → the problem →
// the method → what the Q1 Lab includes and costs → no pressure → clients → FAQ → closing
// call to action. Sticky button on phones.
// The page's one job is booking the free call; Gabs sells the Q1 Lab on the call.
import type { Hero as HeroCopy } from "@/content/apply/concepts";
import type { Market } from "@/content/apply/offer";
import { PAY_AFTER_CALL } from "@/content/apply/landing";
import LandingHero from "./LandingHero";
import ApplicationForm from "./ApplicationForm";
import { CallSteps, FinalCta, Method, NoPressure, Problem } from "./LandingSections";
import { Inclusions } from "./OfferBlocks";
import { Testimonials } from "./Proof";
import Faq from "./Faq";
import StickyCta from "./StickyCta";
import Video from "./Video";

export default function VariantA({ hero, market }: { hero: HeroCopy; market: Market }) {
  return (
    <div className="flex flex-col gap-12 pb-20 sm:pb-0">
      <div className="flex flex-col gap-6">
        <LandingHero hero={hero} market={market} />
        <ApplicationForm look="card" />
        <Video />
      </div>
      <CallSteps />
      <Problem />
      <Method />
      <Inclusions market={market} note={PAY_AFTER_CALL} />
      <NoPressure />
      <Testimonials />
      <Faq />
      <FinalCta />
      <StickyCta />
    </div>
  );
}
