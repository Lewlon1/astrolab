"use client";

// Multi-step booking form. Step 1 = one tap (FIT_STEP), so starting costs nothing.
// Step 2 = first name, email + consent (saved as a partial lead straight away, so a drop-out later
// is still a lead). Then the steps in content/apply/application.ts; "It's out of my budget"
// on the price question offers all the services on the homepage instead. Then the 20-minute Cal
// calendar inline on the page (no pop-up), with metadata for the webhook.
// If the email was already given on the page (B's gate), the email step is skipped so it isn't asked twice.
import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CAL_BRAND } from "@/lib/booking";
import { flush } from "@/lib/analytics/track";
import { adMatchParams, trackBookedCall } from "@/lib/fbpixel";
import { useConsent } from "@/context/ConsentContext";
import { STEPS_BEFORE, optionsFor, stepDoneEvent } from "@/lib/apply/formSteps";
import { EARLIEST_BIRTH_DATE, isBirthDate, latestBirthDate } from "@/lib/apply/validate";
import { APPLICATION_UI, FIT_STEP, STEPS, type Question, type Step } from "@/content/apply/application";
import { OUT_OF_BUDGET_UI, QUIZ } from "@/content/apply/landing";
import { OFFER } from "@/content/apply/offer";
import { BTN_LIGHT, EYEBROW, ERROR_LIGHT, FOCUS, INPUT_LIGHT, cx } from "@/components/lab/classes";
import EmailCapture, { postJson, type Captured } from "./EmailCapture";
import { H2, SECTION } from "./OfferBlocks";
import { useLp } from "./LpContext";
import InfoTip from "./InfoTip";

/**
 * Saves the answers so far on the lead, so they're kept if the visitor stops here. Runs in the
 * background (keepalive survives leaving the page) and never gets in the visitor's way.
 */
function keepAnswers(lead: Captured, answers: Record<string, string>) {
  void fetch("/api/apply/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ leadId: lead.leadId, email: lead.email, answers }),
    keepalive: true,
  }).catch(() => {});
}

type CalBooking = { link: string; params: Record<string, string>; url: string };
/** `countBooking`: this lead hasn't booked before, so the booking counts as a Meta Lead. */
type Applied = { ok: true; cal: CalBooking; countBooking?: boolean };

const TOTAL = STEPS.length + STEPS_BEFORE; // one-tap step + email step + question steps

function ProgressBar({ step }: { step: number }) {
  const pct = Math.round((step / TOTAL) * 100);
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 font-dm-mono text-[12px] uppercase tracking-[0.12em] text-midBrown">
        {APPLICATION_UI.stepLabel.replace("{n}", String(step)).replace("{total}", String(TOTAL))}
      </p>
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={TOTAL}
        aria-valuenow={step}
        aria-label={APPLICATION_UI.title}
        className="h-[6px] w-full overflow-hidden rounded-full bg-sagePale"
      >
        <div className="h-full rounded-full bg-coral2 transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const BIG_LABEL = "font-fraunces text-[22px] font-medium leading-[1.25] text-deepBrown";
const SMALL_LABEL = "text-[15px] font-medium text-deepBrown";

function QuestionField({
  q,
  value,
  onChange,
  error,
  small = false,
  autoFocus = false,
  label,
  instalments = null,
}: {
  q: Question;
  /** The market's instalment wording, for options that name it. */
  instalments?: string | null;
  /** Label with placeholders filled in (e.g. the price). Defaults to q.label. */
  label?: string;
  value: string;
  onChange: (v: string) => void;
  error: string | null;
  /** One of several fields on a step: a plain label instead of a heading-size one. */
  small?: boolean;
  autoFocus?: boolean;
}) {
  const id = useId();
  const describedBy = [q.hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  const hint = q.hint ? (
    <p id={`${id}-hint`} className="m-0 text-[14px] text-midBrown">
      {q.hint}
    </p>
  ) : null;

  if (q.kind === "choice") {
    // One tap answers and moves on (onChange is told the value; the caller advances).
    return (
      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0" aria-describedby={describedBy}>
        <legend className={cx("mb-3", small ? SMALL_LABEL : BIG_LABEL)}>{label ?? q.label}</legend>
        {hint}
        {optionsFor(q, instalments).map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cx(
              "w-full cursor-pointer rounded-[12px] border-[1.5px] px-4 py-3 text-left font-spectral text-[16px] text-deepBrown",
              "hover:border-coral2",
              FOCUS,
              "focus-visible:outline-coral2",
              value === o.value ? "border-coral2 bg-coralPale" : "border-cardBorder bg-sagePale",
            )}
          >
            {o.label}
          </button>
        ))}
      </fieldset>
    );
  }

  const common = {
    id,
    value,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    maxLength: q.maxLength,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: INPUT_LIGHT,
    autoFocus,
  };
  const input =
    q.kind === "textarea" ? (
      <textarea rows={4} {...common} />
    ) : q.kind === "date" ? (
      <input type="date" min={EARLIEST_BIRTH_DATE} max={latestBirthDate()} autoComplete="bday" {...common} />
    ) : q.kind === "time" ? (
      <input type="time" {...common} />
    ) : (
      <input type="text" autoComplete={q.autoComplete} {...common} />
    );
  const labelEl = (
    <label htmlFor={id} className={small ? SMALL_LABEL : BIG_LABEL}>
      {label ?? q.label}
    </label>
  );
  return (
    <div className={cx("flex flex-col", small ? "gap-2" : "gap-3")}>
      {q.kind === "time" && q.tip ? (
        <div className="relative flex items-center gap-2">
          {labelEl}
          <InfoTip tip={q.tip} />
        </div>
      ) : (
        labelEl
      )}
      {hint}
      {input}
    </div>
  );
}

type Props = {
  /** Email already captured elsewhere on the page (B's gate): the email step is skipped. */
  captured?: Captured | null;
  /** Count the application as started as soon as it shows with the email done (variant B). */
  autoStart?: boolean;
  /** Email step completed here: lets the page share the email. */
  onCaptured?: (c: Captured) => void;
  /** "card": the boxed quiz under the hero video, with its own eyebrow and intro (variant A). */
  look?: "section" | "card";
};

export default function ApplicationForm({ captured: initial = null, autoStart = false, onCaptured, look = "section" }: Props) {
  const { variant, concept, market, utm, lpTrack, progress } = useLp();
  const { marketingAllowed } = useConsent();
  const [captured, setCaptured] = useState<Captured | null>(initial);
  const [fitDone, setFitDone] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  /** They said the price is out of their budget: show the way to the single sessions. */
  const [notNow, setNotNow] = useState(false);
  /** The field the error belongs to, and what to fix. */
  const [error, setError] = useState<{ field: string | null; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [cal, setCal] = useState<CalBooking | null>(null);
  const [countBooking, setCountBooking] = useState(true);
  const started = useRef(false);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const notNowRef = useRef<HTMLHeadingElement>(null);
  const qRef = useRef<HTMLDivElement>(null);

  useEffect(() => setCaptured((c) => c ?? initial), [initial]);

  const markStarted = () => {
    if (started.current) return;
    started.current = true;
    progress.current.formStarted = true;
    lpTrack("lp_application_started", { prefilled: Boolean(initial) });
  };
  // B arrives with the email done: the application starts when this form appears.
  useEffect(() => {
    if (initial && autoStart) markStarted();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  // Cal embed: brand it, and record a booked call. After consent this sends Meta Lead (the ad
  // set's conversion) and Schedule, once each per person; the Cal webhook sends the same two
  // from the server, with the same event IDs.
  useEffect(() => {
    if (!cal) return;
    let api: Awaited<ReturnType<typeof getCalApi>> | undefined;
    const onBooked = () => {
      lpTrack("lp_call_booked", { via: "cal_embed" });
      flush();
      if (marketingAllowed && captured && countBooking) trackBookedCall({ leadId: captured.leadId, market, email: captured.email });
    };
    (async () => {
      api = await getCalApi();
      api("ui", { cssVarsPerTheme: { light: { "cal-brand": CAL_BRAND }, dark: { "cal-brand": CAL_BRAND } }, layout: "month_view", theme: "light" });
      api("on", { action: "bookingSuccessful", callback: onBooked });
    })();
    return () => api?.("off", { action: "bookingSuccessful", callback: onBooked });
  }, [cal, lpTrack, marketingAllowed, captured, countBooking, market]);

  const { full: price, instalments } = OFFER.price[market];
  const labelFor = (q: Question) => q.label.replace("{price}", price);
  const current: Step = STEPS[stepIndex];
  const step = !fitDone ? 1 : !captured ? 2 : stepIndex + 1 + STEPS_BEFORE;
  // For the drop-off readout: which step they were on when they left.
  const stepId = cal ? "calendar" : notNow ? "not_now" : !fitDone ? "fit" : !captured ? "email" : current.id;
  useEffect(() => {
    progress.current.formStep = stepId;
  }, [progress, stepId]);
  const last = stepIndex === STEPS.length - 1;
  const keepInView = () => requestAnimationFrame(() => qRef.current?.scrollIntoView({ block: "nearest" }));

  const submit = async () => {
    if (!captured) return;
    setBusy(true);
    // Consent flag + Meta IDs ride along as Cal metadata, for the server-side Lead and Schedule.
    // Empty without consent or off production; then the server adds no IP or user agent either.
    const ad = adMatchParams(marketingAllowed);
    const r = await postJson<Applied>("/api/apply", {
      leadId: captured.leadId,
      email: captured.email,
      answers,
      variant,
      concept,
      market,
      utm,
      adOk: Object.keys(ad).length > 0,
    });
    setBusy(false);
    if (!r.ok) {
      const idx = STEPS.findIndex((st) => st.fields.some((f) => f.id === r.error.field));
      if (idx >= 0) setStepIndex(idx);
      return setError({ field: idx >= 0 ? (r.error.field ?? null) : null, message: r.error.message });
    }
    lpTrack("lp_application_submitted");
    flush();
    setCountBooking(r.data.countBooking !== false); // missing = count it: a lost Lead is worse than a repeat
    const url = new URL(r.data.cal.url);
    // Their name too, so Cal doesn't ask for it again.
    const extra = { ...ad, ...(captured.name ? { name: captured.name } : {}) };
    for (const [k, v] of Object.entries(extra)) url.searchParams.set(k, v);
    setCal({ ...r.data.cal, params: { ...r.data.cal.params, ...extra }, url: url.toString() });
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  /** Moves past the current step once its required fields are filled. `extra` holds a tap not yet in state. */
  const advance = (extra: Record<string, string> = {}) => {
    const all = { ...answers, ...extra };
    const missing = current.fields.find((f) => f.required && !(all[f.id] ?? "").trim());
    if (missing) {
      return setError({
        field: missing.id,
        message: missing.kind === "choice" ? APPLICATION_UI.errors.choice : APPLICATION_UI.errors.required,
      });
    }
    // The form is noValidate, so the date field's own min and max don't stop anyone.
    const badDate = current.fields.find((f) => f.kind === "date" && all[f.id] && !isBirthDate(all[f.id]));
    if (badDate) return setError({ field: badDate.id, message: APPLICATION_UI.errors.date });
    setError(null);
    const done = stepDoneEvent(current, all);
    if (done) {
      lpTrack(done.name, done.props);
      flush();
      if (captured) keepAnswers(captured, all);
    }
    if (done?.name === "lp_not_now") {
      setNotNow(true);
      // The button they pressed is gone, so keyboard and screen-reader users start at the message.
      requestAnimationFrame(() => notNowRef.current?.focus({ preventScroll: true }));
      return keepInView();
    }
    if (!last) {
      setStepIndex(stepIndex + 1);
      return keepInView();
    }
    void submit();
  };

  const choose = (id: string, v: string) => {
    markStarted();
    setAnswers((a) => ({ ...a, [id]: v }));
    if (id === FIT_STEP.fields[0].id) {
      lpTrack("lp_fit_answered", { fit: v });
      setFitDone(true);
      if (captured) keepAnswers(captured, { ...answers, [id]: v });
      return keepInView();
    }
    advance({ [id]: v });
  };

  const isCard = look === "card";
  const choiceOnly = current.fields.length === 1 && current.fields[0].kind === "choice";

  return (
    <section
      id="apply"
      aria-labelledby="lp-apply"
      className={cx(
        "scroll-mt-6",
        isCard ? "flex flex-col gap-5 rounded-[16px] border-[1.5px] border-coral2 bg-cream2 p-5 sm:p-6" : SECTION,
      )}
    >
      {isCard ? (
        <div className="flex flex-col gap-1">
          <p className={cx(EYEBROW, "text-coral2")}>{QUIZ.eyebrow}</p>
          <h2 id="lp-apply" className="m-0 font-fraunces text-[clamp(24px,5vw,30px)] font-medium leading-[1.15] !text-deepBrown">
            {QUIZ.title}
          </h2>
          <p className="m-0 text-[15px] text-midBrown">{QUIZ.intro}</p>
        </div>
      ) : (
        <h2 id="lp-apply" className={H2}>
          {APPLICATION_UI.title}
        </h2>
      )}

      {cal ? (
        <div className="flex flex-col gap-4">
          <h3 ref={doneRef} tabIndex={-1} className="m-0 font-fraunces text-[24px] font-medium text-deepBrown outline-none">
            {APPLICATION_UI.doneTitle}
          </h3>
          <p className="m-0 max-w-[62ch]">{APPLICATION_UI.doneBody}</p>
          {/* Inline calendar: one less tap than a pop-up, and it can't be blocked as one. */}
          <div
            role="region"
            aria-label={APPLICATION_UI.calendarLabel}
            className="min-h-[520px] w-full overflow-hidden rounded-[14px] border-[1.5px] border-cardBorder bg-cream2"
          >
            <Cal
              calLink={cal.link}
              config={{ layout: "month_view", theme: "light", ...cal.params }}
              style={{ width: "100%", height: "100%", overflow: "scroll" }}
            />
          </div>
          <a
            href={cal.url}
            target="_blank"
            rel="noopener"
            onClick={() => {
              lpTrack("lp_booking_clicked", { via: "link" });
              flush();
            }}
            className="self-start text-[14px] text-midBrown underline underline-offset-[3px]"
          >
            {APPLICATION_UI.bookFallback}
          </a>
        </div>
      ) : notNow ? (
        <div ref={qRef} className="flex scroll-mt-6 flex-col gap-4">
          <h3 ref={notNowRef} tabIndex={-1} className={cx("m-0 !text-deepBrown outline-none", BIG_LABEL)}>
            {OUT_OF_BUDGET_UI.title}
          </h3>
          <p className="m-0 max-w-[62ch] text-midBrown">{OUT_OF_BUDGET_UI.body}</p>
          <a
            href={OUT_OF_BUDGET_UI.href.replace("{market}", market)}
            onClick={() => {
              lpTrack("lp_cta_clicked", { placement: "out_of_budget_services" });
              flush();
            }}
            className={cx(BTN_LIGHT, "self-start text-center no-underline")}
          >
            {OUT_OF_BUDGET_UI.cta}
          </a>
          <button
            type="button"
            onClick={() => {
              setAnswers((a) => ({ ...a, budget: "" }));
              setNotNow(false);
              keepInView();
            }}
            className="self-start border-0 bg-transparent p-0 text-[14px] text-midBrown underline underline-offset-[3px]"
          >
            {APPLICATION_UI.back}
          </button>
        </div>
      ) : (
        <div ref={qRef} className="flex scroll-mt-6 flex-col gap-5">
          <ProgressBar step={step} />
          {!fitDone ? (
            <QuestionField q={FIT_STEP.fields[0]} value={answers.fit ?? ""} onChange={(v) => choose("fit", v)} error={null} />
          ) : !captured ? (
            <>
              <EmailCapture
                placement="application"
                submitLabel={APPLICATION_UI.continue}
                onStart={markStarted}
                onCaptured={(c) => {
                  setCaptured(c);
                  onCaptured?.(c);
                  keepAnswers(c, answers);
                  keepInView();
                }}
              />
              <button
                type="button"
                onClick={() => setFitDone(false)}
                className="self-start border-0 bg-transparent p-0 text-[14px] text-midBrown underline underline-offset-[3px]"
              >
                {APPLICATION_UI.back}
              </button>
            </>
          ) : (
            <form
              noValidate
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                advance();
              }}
              className="flex flex-col gap-5"
            >
              <fieldset key={current.id} className="m-0 flex flex-col gap-5 border-0 p-0">
                {current.title && (
                  <legend className="mb-1 p-0">
                    <span className="block font-fraunces text-[22px] font-medium leading-[1.25] text-deepBrown">{current.title}</span>
                    {current.hint && <span className="mt-2 block text-[14px] text-midBrown">{current.hint}</span>}
                  </legend>
                )}
                {current.fields.map((f, i) => (
                  <QuestionField
                    key={f.id}
                    q={f}
                    label={labelFor(f)}
                    instalments={instalments}
                    small={current.fields.length > 1}
                    autoFocus={i === 0 && f.kind !== "choice"}
                    value={answers[f.id] ?? ""}
                    onChange={(v) => {
                      if (f.kind === "choice") return choose(f.id, v);
                      markStarted();
                      setAnswers((a) => ({ ...a, [f.id]: v }));
                    }}
                    error={error && error.field === f.id ? error.message : null}
                  />
                ))}
              </fieldset>
              {error && (
                <p role="alert" className={ERROR_LIGHT}>
                  {error.message}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-4">
                {!choiceOnly && (
                  <button type="submit" disabled={busy} className={BTN_LIGHT}>
                    {busy ? APPLICATION_UI.submitting : last ? APPLICATION_UI.submit : APPLICATION_UI.continue}
                  </button>
                )}
                {busy && choiceOnly && <span className="text-[14px] text-midBrown">{APPLICATION_UI.submitting}</span>}
                {stepIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStepIndex(stepIndex - 1);
                    }}
                    className="border-0 bg-transparent p-0 text-[14px] text-midBrown underline underline-offset-[3px]"
                  >
                    {APPLICATION_UI.back}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
