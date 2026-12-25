import { createClient } from "@/lib/supabase/server";
import { Lead } from "@/types";
import AdminPageHeader from "@/components/admin/ui/AdminPageHeader";
import LeadsListClient from "@/components/admin/LeadsListClient";
import { LP_LEAD_EVENTS } from "@/lib/apply/events";
import { deriveFunnelStage, withEventAnswers, type FunnelStage } from "@/lib/apply/applicationDisplay";
import { byChunk, readAll } from "@/lib/apply/journeyData";

const PAGE = 1000;

type LpEventRow = { lead_id: string | null; type: string };

/**
 * All /apply funnel events (lp_email_captured / lp_application_submitted /
 * lp_call_booked), paged so PostgREST's row cap can't truncate them.
 * Filters by type rather than by lead id so the URL stays short.
 * Returns null if they can't be read (e.g. RLS), so the caller can fall back.
 */
async function loadLpEvents(supabase: Awaited<ReturnType<typeof createClient>>): Promise<LpEventRow[] | null> {
  const out: LpEventRow[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("lead_events")
      .select("lead_id, type")
      .in("type", [...LP_LEAD_EVENTS])
      .order("id")
      .range(from, from + PAGE - 1)
      .returns<LpEventRow[]>();
    if (error) {
      console.error("[admin/leads] lead_events read failed, code", error.code);
      return null;
    }
    out.push(...(data ?? []));
    if (!data || data.length < PAGE) return out;
  }
}

type AnswerEvent = { session_key: string; event_name: string | null; props: Record<string, unknown> | null };

/** The answers held in each lead's visit (first question, price), oldest first. Empty if unreadable. */
async function loadAnswerEvents(supabase: Awaited<ReturnType<typeof createClient>>, leads: Lead[]): Promise<Map<string, AnswerEvent[]>> {
  const out = new Map<string, AnswerEvent[]>();
  const keys = leads.map((l) => l.session_key).filter((k): k is string => Boolean(k));
  try {
    const events = await byChunk(keys, (chunk) =>
      readAll<AnswerEvent>((a, b) =>
        supabase
          .from("analytics_events")
          .select("session_key, event_name, props")
          .in("session_key", chunk)
          .in("event_name", ["lp_fit_answered", "lp_not_now", "lp_step_completed"])
          .order("occurred_at")
          .order("id")
          .range(a, b),
      ),
    );
    for (const e of events) out.set(e.session_key, [...(out.get(e.session_key) ?? []), e]);
  } catch (e) {
    console.error("[admin/leads] answer events:", e instanceof Error ? e.message : "unexpected error");
  }
  return out;
}

/** Names given to Cal when booking, by lead id: for leads from before the form asked for one. */
async function loadBookingNames(supabase: Awaited<ReturnType<typeof createClient>>): Promise<Map<string, string>> {
  const { data, error } = await supabase
    .from("bookings")
    .select("lead_id, attendee_name")
    .not("lead_id", "is", null)
    .not("attendee_name", "is", null)
    .returns<{ lead_id: string; attendee_name: string }[]>();
  if (error) console.error("[admin/leads] booking names read failed, code", error.code);
  return new Map((data ?? []).map((b) => [b.lead_id, b.attendee_name]));
}

export default async function LeadsPage({ searchParams }: { searchParams: { lead?: string | string[] } }) {
  // /admin/leads?lead=<id> opens that lead's Details (the link on an "Email …" task).
  const openLeadId = typeof searchParams.lead === "string" ? searchParams.lead : null;
  const supabase = await createClient();

  const [{ data: leads }, events, bookingNames] = await Promise.all([
    supabase.from("leads").select("*").order("created_at", { ascending: false }).returns<Lead[]>(),
    loadLpEvents(supabase),
    loadBookingNames(supabase),
  ]);

  const allLeads = leads ?? [];

  const typesByLead = new Map<string, string[]>();
  for (const e of events ?? []) {
    if (!e.lead_id) continue;
    const list = typesByLead.get(e.lead_id) ?? [];
    list.push(e.type);
    typesByLead.set(e.lead_id, list);
  }
  // Without events (fallback) the stage comes from the lead row alone:
  // application_submitted_at / experiment_id. "Booked" can't be seen then.
  const stages: Record<string, FunnelStage | null> = {};
  for (const lead of allLeads) stages[lead.id] = deriveFunnelStage(lead, typesByLead.get(lead.id));

  const answerEvents = await loadAnswerEvents(supabase, allLeads);
  const shownLeads = allLeads.map((lead) => ({
    ...lead,
    name: lead.name ?? bookingNames.get(lead.id) ?? null,
    application: withEventAnswers(lead.application, answerEvents.get(lead.session_key ?? "") ?? []),
  }));

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Leads"
        description={`${allLeads.length} total lead${allLeads.length !== 1 ? "s" : ""}`}
      />
      <LeadsListClient key={openLeadId} openLeadId={openLeadId} leads={shownLeads} stages={stages} eventsUnavailable={events === null} />
    </div>
  );
}
