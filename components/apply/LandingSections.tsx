"use client";

// The mockup's middle of the page: what happens on the call (step 2 explains the Why · Where · How
// method) and the closing call to action. All copy comes from content/apply/landing.ts.
import { CALL, FINAL, METHOD } from "@/content/apply/landing";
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
              {"method" in s && s.method && <MethodRows />}
            </span>
          </li>
        ))}
      </ol>
      <BookLink label={CALL.cta} placement="call_steps" />
    </section>
  );
}

function MethodRows() {
  return (
    <dl className="m-0 mt-3 flex flex-col gap-3 border-l-2 border-cardBorder pl-4">
      {METHOD.rows.map((r) => (
        <div key={r.word} className="flex flex-col gap-0.5">
          <dt className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-fraunces text-[20px] font-medium leading-tight text-coral2">{r.word}</span>
            <span className="font-dm-mono text-[11px] uppercase tracking-[0.08em] text-midBrown">{r.source}</span>
          </dt>
          <dd className="m-0 text-[16px] text-midBrown">
            <span className="font-medium text-deepBrown">{r.line}</span> {r.body}
          </dd>
        </div>
      ))}
    </dl>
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
