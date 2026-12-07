"use client";

// The mockup's middle of the page: what happens on the call, the problem in their words, the Why · Where · How method, the no-pressure note and
// the closing call to action. All copy comes from content/apply/landing.ts.
import { CALL, FINAL, METHOD, NO_PRESSURE, PROBLEM } from "@/content/apply/landing";
import { BTN_LIGHT, EYEBROW, cx } from "@/components/lab/classes";
import { H2, SECTION } from "./OfferBlocks";
import { useLp } from "./LpContext";

function BookLink({ label, placement, className }: { label: string; placement: string; className?: string }) {
  const { lpTrack } = useLp();
  return (
    <a href="#apply" className={cx(BTN_LIGHT, "self-start no-underline", className)} onClick={() => lpTrack("lp_cta_clicked", { placement })}>
      {label}
    </a>
  );
}

export function CallSteps() {
  return (
    <section aria-labelledby="lp-call" className={SECTION}>
      <p className={cx(EYEBROW, "text-coral2")}>{CALL.eyebrow}</p>
      <h2 id="lp-call" className={H2}>
        {CALL.title}
      </h2>
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {CALL.steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 flex-none items-center justify-center rounded-full border-[1.5px] border-coral2 font-dm-mono text-[14px] text-coral2"
            >
              {i + 1}
            </span>
            <span>
              <span className="block font-fraunces text-[19px] font-medium text-deepBrown">{s.title}</span>
              <span className="block text-[16px] text-midBrown">{s.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <BookLink label={CALL.cta} placement="call_steps" />
    </section>
  );
}

export function Problem() {
  return (
    <section aria-label={PROBLEM.eyebrow} className={SECTION}>
      <p className={cx(EYEBROW, "text-coral2")}>{PROBLEM.eyebrow}</p>
      <blockquote className="m-0 border-l-[3px] border-coral2 pl-4 font-heading text-[clamp(24px,5vw,30px)] italic leading-[1.25] text-deepBrown">
        {PROBLEM.quote}
      </blockquote>
      {PROBLEM.body.map((p) => (
        <p key={p} className="m-0 max-w-[62ch]">
          {p}
        </p>
      ))}
      <p className="m-0 max-w-[62ch]">
        <strong>{PROBLEM.question}</strong> {PROBLEM.after}
      </p>
    </section>
  );
}

export function Method() {
  return (
    <section aria-labelledby="lp-method" className={SECTION}>
      <p className={cx(EYEBROW, "text-coral2")}>{METHOD.eyebrow}</p>
      <h2 id="lp-method" className={H2}>
        {METHOD.title}
      </h2>
      <dl className="m-0 flex flex-col border-t border-cardBorder">
        {METHOD.rows.map((r) => (
          <div key={r.word} className="grid grid-cols-[76px_1fr] gap-4 border-b border-cardBorder py-4 sm:grid-cols-[96px_1fr]">
            <dt className="font-fraunces text-[28px] font-medium leading-none text-coral2">{r.word}</dt>
            <dd className="m-0 flex flex-col gap-1">
              <span className="font-medium text-deepBrown">{r.line}</span>
              <span className="font-dm-mono text-[11px] uppercase tracking-[0.08em] text-midBrown">{r.source}</span>
              <span className="text-[16px] text-midBrown">{r.body}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function NoPressure() {
  return (
    <section aria-labelledby="lp-nopressure" className="flex flex-col gap-2 rounded-[14px] border-[1.5px] border-sage2 p-5">
      <p className={EYEBROW}>{NO_PRESSURE.eyebrow}</p>
      <h2 id="lp-nopressure" className="m-0 font-fraunces text-[22px] font-medium !text-deepBrown">
        {NO_PRESSURE.title}
      </h2>
      <p className="m-0 text-midBrown">{NO_PRESSURE.body}</p>
    </section>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="lp-final" className={cx(SECTION, "items-center text-center")}>
      <h2 id="lp-final" className={H2}>
        {FINAL.title}
      </h2>
      <p className="m-0 text-midBrown">{FINAL.body}</p>
      <BookLink label={FINAL.cta} placement="final" className="self-center" />
    </section>
  );
}
