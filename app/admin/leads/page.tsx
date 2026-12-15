import { createClient } from "@/lib/supabase/server";
import { Lead } from "@/types";
import AdminPageHeader from "@/components/admin/ui/AdminPageHeader";
import LeadsListClient from "@/components/admin/LeadsListClient";
import { LP_LEAD_EVENTS } from "@/lib/apply/events";
import { deriveFunnelStage, type FunnelStage } from "@/lib/apply/applicationDisplay";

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

export default async function LeadsPage() {
  const supabase = await createClient();

  const [{ data: leads }, events] = await Promise.all([
    supabase.from("leads").select("*").order("created_at", { ascending: false }).returns<Lead[]>(),
    loadLpEvents(supabase),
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

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Leads"
        description={`${allLeads.length} total lead${allLeads.length !== 1 ? "s" : ""}`}
      />
      <LeadsListClient leads={allLeads} stages={stages} eventsUnavailable={events === null} />
    </div>
  );
}
