"use client";

// Gabs's 5-minute prep for an /apply lead: the ad they came from, the card they drew,
// their two answers in their own words, birth data, and the mirror sentence, in the
// order of the call script. Hidden for leads that didn't come through /apply.
import type { Lead, LeadEvent } from "@/types";
import { buildCallPrep, callPrepText } from "@/lib/apply/callPrep";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-[#b8b0a4]">{label}</p>
      <div className="text-sm text-[#1a1a18] whitespace-pre-wrap break-words">{children}</div>
    </div>
  );
}

function callTime(startTime: string | null, timeZone: string | null): string | null {
  if (!startTime) return null;
  const d = new Date(startTime);
  if (Number.isNaN(d.getTime())) return null;
  const fmt = (tz?: string) =>
    d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: tz });
  try {
    const theirs = timeZone ? `${fmt(timeZone)} their time (${timeZone})` : null;
    return [fmt("Europe/Madrid") + " Barcelona", theirs].filter(Boolean).join(" · ");
  } catch {
    return fmt("Europe/Madrid") + " Barcelona";
  }
}

export default function CallPrepCard({
  lead,
  events,
  notify,
}: {
  lead: Lead;
  events: LeadEvent[];
  notify: (message: string, type: "success" | "error") => void;
}) {
  const p = buildCallPrep(lead, events);
  if (!p) return null;

  const when = p.call ? callTime(p.call.startTime, p.call.timeZone) : null;
  const born = [p.birth.date, p.birth.time ?? "time unknown", p.birth.place].filter(Boolean).join(" · ");

  async function copy() {
    if (!p) return;
    try {
      await navigator.clipboard.writeText(callPrepText(p));
      notify("Call prep copied", "success");
    } catch {
      notify("Couldn't copy. Select the text instead.", "error");
    }
  }

  return (
    <section aria-labelledby="call-prep" className="rounded-xl border border-[#e8e5df] bg-[#faf8f4] p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 id="call-prep" className="font-heading text-base text-[#1a1a18]">
          Call prep
        </h3>
        <button
          type="button"
          onClick={copy}
          className="text-xs font-medium border border-[#e8e5df] bg-white rounded-lg px-3 py-1.5 text-[#1a1a18] hover:bg-[#f0ede8]"
        >
          Copy
        </button>
      </div>

      {when && <Row label="Call">{when}</Row>}
      <Row label={`Ad idea · ${p.concept}${p.ad ? ` · ${p.ad}` : ""}`}>
        “{p.hook}”
        <span className="block text-xs text-[#6b6560] mt-0.5">Open with this in one line.</span>
      </Row>
      {p.card && (
        <Row label="Drew on the page">
          {p.card}
          {p.sun ? ` · Sun ${p.sun}` : ""}
          {p.moon ? ` · Moon ${p.moon}` : ""}
          <span className="block text-xs text-[#6b6560] mt-0.5">Warm opener: “You drew {p.card} on the page…”</span>
        </Row>
      )}
      {p.which && <Row label="Sounds like">{p.which}</Row>}
      <Row label="By April they want">{p.april ?? <span className="text-[#b8b0a4]">Not answered yet</span>}</Row>
      <Row label="What keeps repeating">{p.repeat ?? <span className="text-[#b8b0a4]">Not answered yet</span>}</Row>
      {born && <Row label="Born">{born}</Row>}
      {p.price && <Row label="Price they saw">{p.price}, paid in full. Don’t hedge it.</Row>}
      {p.mirror && <Row label="Mirror (word for word)">{p.mirror}</Row>}
      <p className="text-xs text-[#6b6560]">
        Pick one placement and one Q1 2027 transit. Decide: likely fit / unsure / refer. Prep after the 1-hour reminder.
      </p>
    </section>
  );
}
