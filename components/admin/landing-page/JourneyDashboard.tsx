// The /admin/landing-page view. Server-rendered: filters are links, visits open with <details>.
import Link from "next/link";
import type { ReactNode } from "react";
import { MAX_VISITS } from "@/lib/apply/journeyData";
import {
  OUTCOMES,
  OUTCOME_LABELS,
  SECTION_LABELS,
  formStepLabel,
  summarise,
  type Journey,
  type Outcome,
} from "@/lib/apply/journeys";

const RANGES = { "24h": "24 hours", "7d": "7 days", "30d": "30 days" } as const;
const TRAFFIC = { ads: "From ads", all: "All visits", test: "Test visits" } as const;
type Range = keyof typeof RANGES;
type Traffic = keyof typeof TRAFFIC;
export type Filters = { range: Range; traffic: Traffic; ending: Outcome | null };

const LIST_LIMIT = 50;

export function readFilters(p: Record<string, string | string[] | undefined>): Filters {
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  return {
    range: one(p.range) in RANGES ? (one(p.range) as Range) : "7d",
    traffic: one(p.traffic) in TRAFFIC ? (one(p.traffic) as Traffic) : "ads",
    ending: OUTCOMES.find((o) => o === one(p.ending)) ?? null,
  };
}

function duration(s: number | null): string {
  if (s === null) return "–";
  const t = Math.round(s);
  return t < 60 ? `${t}s` : `${Math.floor(t / 60)}m ${String(t % 60).padStart(2, "0")}s`;
}
const pct = (n: number, of: number) => (of > 0 ? `${Math.round((n / of) * 100)}%` : "–");

const WHEN = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
const CLOCK = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Europe/London" });
const at = (f: Intl.DateTimeFormat, iso: string) => (iso ? f.format(new Date(iso)) : "");

const MUTED = "text-[#6b6560]";
const TH = "px-2 py-2 text-right font-medium text-[#6b6560] first:pl-0 first:text-left last:pr-0";
const TD = "px-2 py-2 text-right tabular-nums first:pl-0 first:text-left last:pr-0";

function Card({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border border-[#e8e5df] bg-white p-4 sm:p-6">
      <h2 className="font-heading text-lg text-[#1a1a18]">{title}</h2>
      {note && <p className={`mt-1 text-xs ${MUTED}`}>{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** A count and its share: on one line, or stacked where a phone's table has no room. */
function Share({ n, of }: { n: number; of: number }) {
  return (
    <>
      {n} <span className={`block sm:inline ${MUTED}`}>
        <span className="hidden sm:inline">· </span>
        {pct(n, of)}
      </span>
    </>
  );
}

function Bar({ value, max }: { value: number; max: number }) {
  const w = max > 0 ? (value / max) * 100 : 0;
  return (
    <div aria-hidden="true" className="h-2 overflow-hidden rounded-r bg-[#f0ede8]">
      <div className="h-full rounded-r bg-deep" style={{ width: `${value > 0 ? Math.max(w, 1) : 0}%` }} />
    </div>
  );
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-[#e8e5df] text-xs">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className={TH}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr:last-child]:border-0 [&>tr]:border-b [&>tr]:border-[#f1efea]">{children}</tbody>
      </table>
    </div>
  );
}

function Tabs<K extends string>({ label, options, current, href }: { label: string; options: Record<K, string>; current: K; href: (k: K) => string }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {(Object.keys(options) as K[]).map((k) => (
        <Link
          key={k}
          href={href(k)}
          aria-current={k === current ? "page" : undefined}
          className={`rounded-full border px-3 py-1.5 text-sm ${k === current ? "border-deep bg-deep text-white" : "border-[#e8e5df] bg-white text-[#1a1a18] hover:border-deep"}`}
        >
          {options[k]}
        </Link>
      ))}
    </nav>
  );
}

function Visit({ j }: { j: Journey }) {
  const read = j.sections.filter((s) => s.seen || s.seconds > 0);
  const max = Math.max(1, ...read.map((s) => s.seconds));
  const facts: [string, string][] = [
    ["Ad", j.ad ?? (j.isAd ? "No ad name in the link" : "Not from an ad")],
    ["On the landing page", duration(j.pageSeconds)],
    ["On the site overall", duration(j.totalSeconds)],
    ["Video", j.videoPct === null ? "Unknown" : `${Math.round(j.videoPct)}% watched, ${j.videoSound ? "sound on" : "muted"}`],
    ["On screen when they left", j.leftAt ? SECTION_LABELS[j.leftAt] : "Unknown"],
    ...(j.startedForm ? ([["Form got to", formStepLabel(j.formStep)]] as [string, string][]) : []),
    ...(j.price ? ([["Price answer", j.price]] as [string, string][]) : []),
    ...(j.saidNotNow && (j.drewCard || j.openedLab)
      ? ([["After saying it was out of reach", j.drewCard ? `Drew ${j.drewCard}` : "Opened the Lab, no card"]] as [string, string][])
      : []),
  ];
  return (
    <details className="group border-b border-[#f1efea] last:border-0">
      <summary className="grid cursor-pointer list-none grid-cols-[12px_1fr_auto] items-baseline gap-x-4 gap-y-1 py-3 text-sm hover:bg-[#fafaf8] sm:grid-cols-[12px_1fr_220px_64px_112px] [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className={`w-3 transition-transform group-open:rotate-90 ${MUTED}`}>
          ›
        </span>
        <span className="min-w-0 font-medium text-[#1a1a18]">
          {OUTCOME_LABELS[j.outcome]}
          {j.email && <span className={`block break-all text-xs font-normal ${MUTED}`}>{j.email}</span>}
        </span>
        <span className={`order-2 col-start-2 text-xs sm:order-none sm:col-start-auto ${MUTED}`}>
          Longest on: <span className="text-[#1a1a18]">{j.longest ? SECTION_LABELS[j.longest] : "unknown"}</span>
        </span>
        <span className="order-1 text-right tabular-nums sm:order-none">{duration(j.totalSeconds)}</span>
        <span className={`order-3 text-right text-xs sm:order-none ${MUTED}`}>{at(WHEN, j.startedAt)}</span>
      </summary>
      <div className="grid gap-6 pb-5 pl-0 pt-2 sm:pl-7 lg:grid-cols-3">
        <dl className="flex flex-col gap-2 text-sm">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className={`text-xs ${MUTED}`}>{k}</dt>
              <dd className="m-0 break-words">{v}</dd>
            </div>
          ))}
          <div className={`text-xs ${MUTED}`}>{[j.device, j.country].filter(Boolean).join(" · ")}</div>
          {j.leadId && (
            <Link href="/admin/leads" className="text-xs text-deep underline">
              Open Leads
            </Link>
          )}
        </dl>
        <div>
          <h3 className={`mb-2 text-xs font-medium ${MUTED}`}>Time on each section</h3>
          {read.length === 0 ? (
            <p className={`text-sm ${MUTED}`}>Not recorded for this visit.</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
              {read.map((s) => (
                <li key={s.name}>
                  <div className="mb-1 flex justify-between gap-3">
                    <span>{SECTION_LABELS[s.name]}</span>
                    <span className="tabular-nums">{duration(s.seconds)}</span>
                  </div>
                  <Bar value={s.seconds} max={max} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className={`mb-2 text-xs font-medium ${MUTED}`}>Step by step</h3>
          <ol className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
            {j.steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className={`w-16 flex-none text-xs leading-5 tabular-nums ${MUTED}`}>{at(CLOCK, s.at)}</span>
                <span className="min-w-0 break-words">{s.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </details>
  );
}

export default function JourneyDashboard({ journeys, capped, filters }: { journeys: Journey[]; capped: boolean; filters: Filters }) {
  const { range, traffic, ending } = filters;
  const shown = journeys.filter((j) => (traffic === "test" ? j.qa : !j.qa && (traffic === "all" || j.isAd)));
  const href = (f: Partial<Filters>) => {
    const n = { ...filters, ...f };
    return `/admin/landing-page?range=${n.range}&traffic=${n.traffic}${n.ending ? `&ending=${n.ending}` : ""}`;
  };
  const s = summarise(shown);
  const count = (o: Outcome) => s.outcomes.find((x) => x.outcome === o)?.count ?? 0;
  const list = ending ? shown.filter((j) => j.outcome === ending) : shown;
  const untracked = s.visits - s.trackedVisits;

  const kpis = [
    { label: "Visits", value: String(s.visits), sub: `${s.trackedVisits} with section detail` },
    { label: "Booked the call", value: String(count("booked")), sub: `${pct(count("booked"), s.visits)} of visits` },
    { label: "Drew a Lab card instead", value: String(count("lab")), sub: `${pct(count("lab"), s.visits)} of visits` },
    { label: "Typical time on site", value: duration(s.medianTotal), sub: `${duration(s.medianPage)} on the landing page` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Tabs label="Period" options={RANGES} current={range} href={(k) => href({ range: k })} />
        <Tabs label="Traffic" options={TRAFFIC} current={traffic} href={(k) => href({ traffic: k })} />
      </div>

      {capped && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Only the newest {MAX_VISITS.toLocaleString("en-GB")} visits in this period are counted here. Pick a shorter period for complete numbers.
        </p>
      )}

      {shown.length === 0 ? (
        <p className={`rounded-xl border border-[#e8e5df] bg-white p-6 text-sm ${MUTED}`}>
          {traffic === "ads"
            ? "No visits from ads in this period. Ad visits are recognised by the utm tags on the ad's link."
            : "No visits in this period."}
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-xl border border-[#e8e5df] bg-white p-4">
                <dt className={`text-sm ${MUTED}`}>{k.label}</dt>
                <dd className="m-0 mt-1 text-2xl font-medium text-[#1a1a18]">{k.value}</dd>
                <dd className={`m-0 text-xs ${MUTED}`}>{k.sub}</dd>
              </div>
            ))}
          </dl>

          <Card title="How visits ended" note="Each visit is counted once. Tap an ending to list those visits below.">
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {s.outcomes.map((o) => (
                <li key={o.outcome}>
                  <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
                    <Link
                      href={`${href({ ending: ending === o.outcome ? null : o.outcome })}#visits`}
                      className={`hover:underline ${ending === o.outcome ? "font-medium text-deep underline" : "text-[#1a1a18]"}`}
                    >
                      {OUTCOME_LABELS[o.outcome]}
                    </Link>
                    <span className="tabular-nums">
                      {o.count} <span className={MUTED}>· {pct(o.count, s.visits)}</span>
                    </span>
                  </div>
                  <Bar value={o.count} max={s.visits} />
                  {o.count > 0 && (
                    <p className={`m-0 mt-1 text-xs ${MUTED}`}>
                      Typically {duration(o.medianTotal)} on site
                      {o.longest && <>, longest on {SECTION_LABELS[o.longest]}</>}
                    </p>
                  )}
                </li>
              ))}
            </ul>
            {s.notNow.said > 0 && (
              <p className={`m-0 mt-5 border-t border-[#f1efea] pt-4 text-sm ${MUTED}`}>
                {s.notNow.said} said the price was out of reach. Of those, {s.notNow.drew} drew a Lab card and {s.notNow.booked} went on to book anyway.
              </p>
            )}
          </Card>

          {s.trackedVisits === 0 ? (
            <p className={`rounded-xl border border-[#e8e5df] bg-white p-6 text-sm ${MUTED}`}>
              These visits were made before section tracking went live, so there is no section, video or form detail for them.
            </p>
          ) : (
            <>
              {untracked > 0 && (
                <p className={`m-0 text-sm ${MUTED}`}>
                  The next three tables leave out {untracked} {untracked === 1 ? "visit" : "visits"} with no section detail.
                </p>
              )}
              <Card
                title="What they looked at"
                note="In page order. “Left here” = it filled most of the screen when they left without finishing the form."
              >
                <Table head={["Section", "Saw it", "Average time", "Left here"]}>
                  {s.sections.map((x) => (
                    <tr key={x.name}>
                      <td className={`${TD} min-w-[150px]`}>
                        {SECTION_LABELS[x.name]}
                        <div className="mt-1.5 max-w-[320px]">
                          <Bar value={x.seen} max={s.trackedVisits} />
                        </div>
                      </td>
                      <td className={TD}>
                        <Share n={x.seen} of={s.trackedVisits} />
                      </td>
                      <td className={TD}>{duration(x.avgSeconds)}</td>
                      <td className={TD}>
                        <Share n={x.leftHere} of={s.trackedVisits} />
                      </td>
                    </tr>
                  ))}
                </Table>
              </Card>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Video" note="Share of the video watched with it on screen. The form sits above it, so some started the form first.">
                  <Table head={["Watched", "Visits", "Left at video", "Started form", "Booked"]}>
                    {s.video.map((v) => (
                      <tr key={v.label}>
                        <td className={TD}>{v.label}</td>
                        <td className={TD}>{v.count}</td>
                        <td className={TD}>{v.leftAtVideo}</td>
                        <td className={TD}>{v.startedForm}</td>
                        <td className={TD}>{v.booked}</td>
                      </tr>
                    ))}
                  </Table>
                </Card>
                <Card title="Where the form loses people" note="The question showing when someone who had started the form left without finishing it.">
                  {s.formStops.length === 0 ? (
                    <p className={`m-0 text-sm ${MUTED}`}>Nobody has left part-way through the form.</p>
                  ) : (
                    <ul className="m-0 flex list-none flex-col gap-3 p-0 text-sm">
                      {s.formStops.map((f) => (
                        <li key={f.step}>
                          <div className="mb-1 flex justify-between gap-3">
                            <span>{f.label}</span>
                            <span className="tabular-nums">{f.count}</span>
                          </div>
                          <Bar value={f.count} max={s.formStopped} />
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>
            </>
          )}

          <Card title="By ad">
            <Table head={["Ad", "Visits", "Typical time", "Started form", "Drew Lab card", "Booked"]}>
              {s.ads.map((a) => (
                <tr key={a.ad}>
                  <td className={`${TD} min-w-[140px] break-words`}>{a.ad}</td>
                  <td className={TD}>{a.visits}</td>
                  <td className={TD}>{duration(a.medianTotal)}</td>
                  <td className={TD}>{a.startedForm}</td>
                  <td className={TD}>{a.lab}</td>
                  <td className={TD}>{a.booked}</td>
                </tr>
              ))}
            </Table>
          </Card>

          <div id="visits" className="scroll-mt-6">
            <Card
              title={ending ? `Visits: ${OUTCOME_LABELS[ending]}` : "Every visit"}
              note={
                <>
                  Newest first. Open one to see what they looked at, step by step.
                  {list.length > LIST_LIMIT && ` Showing ${LIST_LIMIT} of ${list.length}.`}
                  {ending && (
                    <>
                      {" "}
                      <Link href={`${href({ ending: null })}#visits`} className="text-deep underline">
                        Show all visits
                      </Link>
                    </>
                  )}
                </>
              }
            >
              {list.length === 0 ? (
                <p className={`m-0 text-sm ${MUTED}`}>No visits ended this way.</p>
              ) : (
                list.slice(0, LIST_LIMIT).map((j) => <Visit key={j.sessionKey} j={j} />)
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
