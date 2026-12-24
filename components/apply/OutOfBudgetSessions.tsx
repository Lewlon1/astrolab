"use client";

// Shown after "It's out of my budget" on the price question: the paid single sessions, booked the
// same way as on the homepage (BookAction). PaymentRedirectListener sends the client to Stripe once
// a session is booked. It is mounted here, not in the /apply layout, so it is gone by the time the
// free discovery call can be booked.
import { useEffect, useRef } from "react";
import BookAction from "@/components/booking/BookAction";
import PaymentRedirectListener from "@/components/booking/PaymentRedirectListener";
import { BTN_LIGHT, cx } from "@/components/lab/classes";
import { OUT_OF_BUDGET_UI as UI } from "@/content/apply/landing";
import { flush } from "@/lib/analytics/track";
import type { ApplySession } from "@/lib/apply/sessions";
import { armPaymentRedirect } from "@/lib/payments/payRedirect";
import { useLp } from "./LpContext";

const BUTTON = cx(BTN_LIGHT, "text-center no-underline");

export default function OutOfBudgetSessions({ sessions, onBack }: { sessions: readonly ApplySession[]; onBack: () => void }) {
  const { lpTrack } = useLp();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The button that opened this screen is gone, so keyboard and screen-reader users start here.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    // Someone who opens a session, then goes back, must not be sent to pay for it later.
    return () => armPaymentRedirect(null);
  }, []);

  const picked = (what: string) => {
    lpTrack("lp_cta_clicked", { placement: `out_of_budget_${what}` });
    flush();
  };

  return (
    <div className="flex flex-col gap-4">
      <PaymentRedirectListener />
      <h3 ref={headingRef} tabIndex={-1} className="m-0 font-fraunces text-[22px] font-medium leading-[1.25] !text-deepBrown outline-none">
        {UI.title}
      </h3>
      {sessions.length > 0 ? (
        <>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {sessions.map((s) => {
              const label = UI.book.replace("{name}", s.name);
              return (
                <li key={s.slug} className="flex flex-col gap-3 rounded-[12px] border-[1.5px] border-cardBorder bg-sagePale p-4">
                  <div>
                    <p className="m-0 text-[16px] font-medium text-deepBrown">{s.need}</p>
                    <p className="m-0 mt-1 text-[15px] text-midBrown">
                      {[s.name, s.duration, s.priceLabel].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  {/* Catches the click (mouse or keyboard) from the shared booking button inside. */}
                  <div onClick={(e) => (e.target as HTMLElement).closest("a, button") && picked(s.slug)}>
                    {s.cta.kind === "booking" ? (
                      <BookAction
                        target={s.cta.target}
                        label={label}
                        className={BUTTON}
                        analyticsName="cta_book_apply"
                        conversionName="booking_click"
                        serviceSlug={s.slug}
                      />
                    ) : (
                      <a
                        href={s.cta.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-analytics="cta_book_apply"
                        data-analytics-conversion="booking_click"
                        data-service-slug={s.slug}
                        className={BUTTON}
                      >
                        {label}
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="m-0 text-[14px] text-midBrown">{UI.currency}</p>
        </>
      ) : (
        <>
          <p className="m-0 max-w-[62ch] text-midBrown">{UI.fallback.body}</p>
          <a href={UI.fallback.href} className={cx(BUTTON, "self-start")} onClick={() => picked("services")}>
            {UI.fallback.cta}
          </a>
        </>
      )}
      <button
        type="button"
        onClick={onBack}
        className="self-start border-0 bg-transparent p-0 text-[14px] text-midBrown underline underline-offset-[3px]"
      >
        {UI.back}
      </button>
    </div>
  );
}
