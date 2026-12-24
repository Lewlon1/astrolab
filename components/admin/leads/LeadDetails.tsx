"use client";

// Everything we hold on one lead, opened from the leads table. The answers come with the page;
// the rest is fetched when the row is opened.
import { useEffect, useState, type ReactNode } from "react";
import type { Lead } from "@/types";
import type { LeadDetails as Details } from "@/lib/apply/leadDetails";
import { OUTCOME_LABELS, SECTION_LABELS, formStepLabel } from "@/lib/apply/journeys";
import ApplicationAnswers from "./ApplicationAnswers";

const MUTED = "text-[#6b6560]";

const EVENT_LABELS: Record<string, string> = {
  lp_email_captured: "Gave their email and agreed to emails",
  lp_application_submitted: "Finished the booking form",
  lp_call_booked: "Booked the discovery call",
  lab_email_submitted: "Saved a Lab profile",
  lab_profile_opened: "Opened their Lab profile",
  lab_booking_clicked: "Clicked to book from the Lab",
  subscribed: "Subscribed in MailerLite",
  csv_import: "Imported from a CSV",
  actioned: "Follow-up marked done",
};
const eventLabel = (t: string) => EVENT_LABELS[t] ?? t.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

const when = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "–";
const duration = (s: number | null) => (s === null ? null : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);

type Fact = [string, string | null | undefined];

function Facts({ facts }: { facts: Fact[] }) {
  const shown = facts.filter(([, v]) => v);
  if (!shown.length) return <p className={`text-sm ${MUTED}`}>Nothing recorded.</p>;
  return (
    <dl className="space-y-2">
      {shown.map(([k, v]) => (
        <div key={k}>
          <dt className={`text-xs font-medium ${MUTED}`}>{k}</dt>
          <dd className="m-0 break-words text-sm text-[#1a1a18]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <h3 className="mb-2 text-sm font-semibold text-[#1a1a18]">{title}</h3>
      {children}
    </section>
  );
}

export default function LeadDetails({ lead }: { lead: Lead }) {
  const [details, setDetails] = useState<Details | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetch(`/api/admin/leads/${lead.id}`)
      .then(async (r) => (r.ok ? ((await r.json()) as Details) : Promise.reject(new Error("failed"))))
      .then((d) => live && setDetails(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [lead.id]);

  const visit = details?.visit;
  const birth = details?.lab?.birth;
  const read = visit?.sections.filter((s) => s.seen).map((s) => (s.seconds ? `${SECTION_LABELS[s.name]} (${duration(s.seconds)})` : SECTION_LABELS[s.name]));

  return (
    // On a phone the table scrolls sideways, so keep the panel pinned and as wide as the screen allows.
    <div className="sticky left-4 grid w-[calc(100vw-4.25rem)] gap-x-8 gap-y-6 md:static md:w-auto md:grid-cols-2 xl:grid-cols-4">
      <Block title="Their answers">
        <ApplicationAnswers application={lead.application} submittedAt={lead.application_submitted_at} />
      </Block>

      <Block title="Contact and source">
        {!lead.unsubscribed && (
          <a
            href={`mailto:${encodeURIComponent(lead.email).replace("%40", "@")}`}
            className="mb-3 inline-block break-all rounded-lg bg-deep px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-deep/90"
          >
            Email {lead.name || lead.email}
          </a>
        )}
        <Facts
          facts={[
            ["Email", lead.email],
            ["Added", when(lead.created_at)],
            ["Emails", lead.unsubscribed ? "Unsubscribed: don't email" : null],
            ["Instagram", lead.ig_handle],
            ["Language", lead.language],
            ["Tags", lead.tags?.join(", ")],
            ["Page", lead.market ? `/apply/${lead.market}` : lead.landing_path],
            ["Came from", [lead.utm_source, lead.utm_medium].filter(Boolean).join(" / ")],
            ["Campaign", lead.utm_campaign],
            ["Ad", lead.utm_content],
            ["Referrer", lead.referrer],
          ]}
        />
      </Block>

      {failed ? (
        <p role="alert" className="text-sm text-amber-800">
          Couldn&apos;t load the rest. Close and reopen this lead to try again.
        </p>
      ) : !details ? (
        <p className={`text-sm ${MUTED}`}>Loading the rest…</p>
      ) : (
        <>
          <Block title="Bookings and history">
            {details.bookings.length > 0 && (
              <ul className="m-0 mb-4 list-none space-y-2 p-0 text-sm">
                {details.bookings.map((b) => (
                  <li key={b.id}>
                    <span className="block text-[#1a1a18]">{b.service_slug?.replace(/-/g, " ") ?? "Booking"}</span>
                    <span className={`text-xs ${MUTED}`}>
                      {[when(b.start_time), b.cal_status, b.payment_status].filter(Boolean).join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {details.history.length > 0 ? (
              <ol className="m-0 list-none space-y-2 p-0 text-sm">
                {details.history.map((h) => (
                  <li key={h.id}>
                    <span className="block text-[#1a1a18]">{eventLabel(h.type)}</span>
                    <span className={`text-xs ${MUTED}`}>{when(h.occurred_at)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              details.bookings.length === 0 && <p className={`text-sm ${MUTED}`}>Nothing recorded.</p>
            )}
          </Block>

          <Block title="Their visit">
            <Facts
              facts={[
                ["How it ended", visit && OUTCOME_LABELS[visit.outcome]],
                ["Lab card", details.lab?.card_drawn ?? visit?.drewCard],
                ["Lab profile saved", details.lab && when(details.lab.created_at)],
                ["Thought of the reading", details.lab?.vote ? (details.lab.vote > 0 ? "Thumbs up" : "Thumbs down") : null],
                ["Birth details (Lab)", birth ? [birth.date, birth.time?.slice(0, 5) ?? "time unknown", birth.place].join(", ") : details.lab && "Not shown: they agreed to the earlier Lab wording, which didn't cover personal follow-up"],
                ["Sun, Moon, Rising", birth && [birth.sun, birth.moon, birth.rising || "Rising unknown"].filter(Boolean).join(", ")],
                ["Form got to", visit?.startedForm && visit.formStep ? formStepLabel(visit.formStep) : null],
                ["Parts of the page seen", read?.join(", ")],
                ["Video", visit && visit.videoPct !== null ? `${Math.round(visit.videoPct)}% watched, ${visit.videoSound ? "sound on" : "muted"}` : null],
                ["Time on the site", visit && duration(visit.totalSeconds)],
                ["Device and country", visit && [visit.device, visit.country].filter(Boolean).join(" · ")],
              ]}
            />
            {visit && visit.steps.length > 0 && (
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-deep">Step by step</summary>
                <ol className="m-0 mt-2 list-none space-y-1 p-0">
                  {visit.steps.map((s, i) => (
                    <li key={i}>{s.label}</li>
                  ))}
                </ol>
              </details>
            )}
          </Block>

          {details.missing.length > 0 && (
            <p role="alert" className="text-sm text-amber-800 md:col-span-2 xl:col-span-4">
              Couldn&apos;t read: {details.missing.join(", ")}. The rest is complete.
            </p>
          )}
        </>
      )}
    </div>
  );
}
