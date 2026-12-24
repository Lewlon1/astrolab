"use client";

// Variant A — the "Why · Where · How" mockup layout (docs/prototypes/why-where-how-landing.html):
// headline → booking quiz → video → what happens on the call (the method is step 2) → what the
// Q1 Lab includes and costs → clients → Gabriela's bio → FAQ → closing call to action.
// Sticky button on phones.
// The page's one job is booking the free call; Gabs sells the Q1 Lab on the call.
import type { Hero as HeroCopy } from "@/content/apply/concepts";
import type { Market } from "@/content/apply/offer";
import type { ApplySession } from "@/lib/apply/sessions";
import LandingHero, { LandingBio } from "./LandingHero";
import ApplicationForm from "./ApplicationForm";
import { CallSteps, FinalCta } from "./LandingSections";
import { Inclusions } from "./OfferBlocks";
import { Testimonials } from "./Proof";
import Faq from "./Faq";
import StickyCta from "./StickyCta";
import Video from "./Video";
import { LpLeave, LpSection } from "./LpSection";

export default function VariantA({ hero, market, sessions }: { hero: HeroCopy; market: Market; sessions: readonly ApplySession[] }) {
  return (
    <div className="flex flex-col gap-12 pb-20 sm:pb-0">
      <div className="flex flex-col gap-6">
        <LpSection name="hero">
          <LandingHero hero={hero} market={market} />
        </LpSection>
        <LpSection name="booking_form">
          <ApplicationForm sessions={sessions} look="card" />
        </LpSection>
        <LpSection name="video">
          <Video />
        </LpSection>
      </div>
      <LpSection name="call_steps">
        <CallSteps />
      </LpSection>
      <LpSection name="offer">
        <Inclusions market={market} />
      </LpSection>
      <LpSection name="testimonials">
        <Testimonials />
      </LpSection>
      <LpSection name="bio">
        <LandingBio />
      </LpSection>
      <LpSection name="faq">
        <Faq />
      </LpSection>
      <LpSection name="final_cta">
        <FinalCta />
      </LpSection>
      <StickyCta />
      <LpLeave />
    </div>
  );
}
