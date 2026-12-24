// Offer sections shared by both variants: who it's for, what you get (with the price and
// its terms), how it works.
// All copy comes from content/apply/offer.ts.
import { OFFER, type Market } from "@/content/apply/offer";
import { PRICE_TERMS } from "@/content/apply/proof";
import { SECTIONS } from "@/content/apply/ui";
import { EYEBROW, cx } from "@/components/lab/classes";

export const H2 = "m-0 font-fraunces text-[clamp(26px,5.5vw,36px)] font-medium leading-[1.1] !text-deepBrown [text-wrap:balance]";
export const SECTION = "flex flex-col gap-4 border-t-[1.5px] border-deepBrown pt-6";

function List({ items, mark }: { items: readonly string[]; mark: string }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-[16px] leading-[1.55]">
          <span aria-hidden="true" className="flex-none font-dm-mono text-coral2">
            {mark}
          </span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export function WhoFor() {
  return (
    <section aria-labelledby="lp-for" className={cx(SECTION, "gap-6")}>
      <div className="flex flex-col gap-4">
        <h2 id="lp-for" className={H2}>
          {SECTIONS.forWho}
        </h2>
        <List items={OFFER.forWho} mark="+" />
      </div>
      <div className="flex flex-col gap-4">
        <h3 className="m-0 font-fraunces text-[22px] font-medium !text-deepBrown">{SECTIONS.notFor}</h3>
        <List items={OFFER.notFor} mark="–" />
      </div>
    </section>
  );
}

export function Inclusions({ market }: { market: Market }) {
  const price = OFFER.price[market];
  return (
    <section aria-labelledby="lp-get" className={SECTION}>
      <p className={EYEBROW}>{OFFER.name}</p>
      <h2 id="lp-get" className={H2}>
        {SECTIONS.inclusions}
      </h2>
      <p className="m-0 max-w-[62ch]">{OFFER.outcome}</p>
      <div className="rounded-[14px] border-[1.5px] border-cardBorder bg-cream2 px-4 sm:px-6">
        <ul className="m-0 list-none p-0">
          {OFFER.inclusions.map((i) => (
            <li key={i.title} className="border-b border-cardBorder py-4 last:border-b-0">
              <span className="block font-fraunces text-[19px] font-medium leading-[1.25] text-deepBrown">{i.title}</span>
              <span className="mt-1 block text-[15px] text-midBrown">{i.body}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t-[1.5px] border-deepBrown py-4">
          <span className="flex flex-col">
            <span className="font-dm-mono text-[12px] uppercase tracking-[0.12em] text-deepBrown">{SECTIONS.priceLabel}</span>
            {price.instalments && (
              <span className="text-[14px] text-midBrown">or {price.instalments.charAt(0).toLowerCase() + price.instalments.slice(1)}</span>
            )}
          </span>
          <span className="font-fraunces text-[34px] font-medium leading-none text-deepBrown">{price.full}</span>
        </p>
      </div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] text-midBrown">
        {OFFER.cap && <li>{OFFER.cap}</li>}
        {PRICE_TERMS.refund && <li>{PRICE_TERMS.refund}</li>}
        {PRICE_TERMS.termsHref && (
          <li>
            <a href={PRICE_TERMS.termsHref} className="text-midBrown underline underline-offset-[3px]">
              {PRICE_TERMS.termsLabel}
            </a>
          </li>
        )}
      </ul>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section aria-labelledby="lp-how" className={SECTION}>
      <h2 id="lp-how" className={H2}>
        {SECTIONS.howItWorks}
      </h2>
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {OFFER.howItWorks.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span aria-hidden="true" className="font-fraunces text-[22px] font-medium tabular-nums text-coral2">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span>
              <span className="block font-fraunces text-[19px] font-medium text-deepBrown">{s.title}</span>
              <span className="block text-[15px] text-midBrown">{s.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
