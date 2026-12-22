// Reads the events behind /admin/landing-page through the signed-in admin's own access (RLS).
// Supabase returns at most 1,000 rows per request, so everything is read in pages.
import type { SupabaseClient } from "@supabase/supabase-js";
import { EXPERIMENT_ID } from "@/lib/experiments";
import { JOURNEY_EVENTS, buildJourneys, type Journey, type JourneyEvent, type JourneyLead, type JourneySession } from "./journeys";

const PAGE = 1000;
/** Newest visits read per load. Past this the page says so rather than showing a silent total. */
export const MAX_VISITS = 1000;
const CHUNK = 40;
const PARALLEL = 8;

type Result<T> = { data: T[] | null; error: { code?: string } | null };

export async function readAll<T>(page: (from: number, to: number) => PromiseLike<Result<T>>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw new Error(`read failed, code ${error.code ?? "unknown"}`);
    out.push(...(data ?? []));
    if ((data ?? []).length < PAGE) return out;
  }
}

/** Runs `read` over the keys in chunks, a few at a time. */
export async function byChunk<T>(keys: string[], read: (chunk: string[]) => Promise<T[]>): Promise<T[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < keys.length; i += CHUNK) chunks.push(keys.slice(i, i + CHUNK));
  const out: T[] = [];
  for (let i = 0; i < chunks.length; i += PARALLEL) {
    for (const rows of await Promise.all(chunks.slice(i, i + PARALLEL).map(read))) out.push(...rows);
  }
  return out;
}

export async function loadJourneys(
  supabase: SupabaseClient,
  fromIso: string,
): Promise<{ journeys: Journey[]; capped: boolean }> {
  const views = await readAll<{ session_key: string }>((a, b) =>
    supabase
      .from("analytics_events")
      .select("session_key")
      .eq("event_name", "lp_view")
      .eq("props->>experiment_id", EXPERIMENT_ID)
      .gte("created_at", fromIso)
      .order("created_at", { ascending: false })
      .order("id")
      .range(a, b),
  );
  const all = Array.from(new Set(views.map((v) => v.session_key)));
  return { journeys: await loadJourneysFor(supabase, all.slice(0, MAX_VISITS)), capped: all.length > MAX_VISITS };
}

/** The journeys for these visits (analytics session keys), newest first. */
export async function loadJourneysFor(supabase: SupabaseClient, keys: string[]): Promise<Journey[]> {
  const [events, sessions, leads] = await Promise.all([
    byChunk(keys, (chunk) =>
      readAll<JourneyEvent>((a, b) =>
        supabase
          .from("analytics_events")
          .select("session_key, event_name, path, props, occurred_at")
          .in("session_key", chunk)
          .in("event_name", [...JOURNEY_EVENTS])
          .order("occurred_at")
          .order("id")
          .range(a, b),
      ),
    ),
    byChunk(keys, (chunk) =>
      readAll<JourneySession>((a, b) =>
        supabase.from("analytics_sessions").select("session_key, device, country, is_bot").in("session_key", chunk).order("session_key").range(a, b),
      ),
    ),
    byChunk(keys, (chunk) =>
      readAll<JourneyLead>((a, b) => supabase.from("leads").select("id, email, session_key").in("session_key", chunk).order("id").range(a, b)),
    ),
  ]);

  const booked = await byChunk(
    leads.map((l) => l.id),
    (chunk) =>
      readAll<{ lead_id: string }>((a, b) =>
        supabase.from("lead_events").select("lead_id").eq("type", "lp_call_booked").in("lead_id", chunk).order("id").range(a, b),
      ),
  );

  return buildJourneys({ events, sessions, leads, bookedLeadIds: booked.map((b) => b.lead_id) });
}
