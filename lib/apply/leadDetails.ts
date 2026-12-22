// Everything we hold on one lead, for the Details panel in /admin/leads. Reads through the
// signed-in admin's own access (RLS). Each part loads on its own, so one failure doesn't hide the rest.
import type { SupabaseClient } from "@supabase/supabase-js";
import { allowsPersonalFollowUp } from "@/content/lab/privacy";
import { signFieldForMailerLite } from "@/lib/lab/storedChart";
import type { StoredChart } from "@/lib/lab/types";
import { loadJourneysFor } from "./journeyData";
import type { Journey } from "./journeys";

export type LeadBooking = {
  id: string;
  service_slug: string | null;
  attendee_name: string | null;
  start_time: string | null;
  cal_status: string | null;
  payment_status: string | null;
};
export type LeadHistory = { id: string; type: string; occurred_at: string | null };
export type LeadLab = {
  card_drawn: string;
  created_at: string | null;
  /** Their thumbs up (1) or down (-1) on the reading. */
  vote: number | null;
  /** Null when they agreed to the earlier consent wording, which didn't cover personal follow-up. */
  birth: { date: string; time: string | null; place: string; sun: string; moon: string; rising: string } | null;
};

export type LeadPart = "visit" | "history" | "bookings" | "lab";
export type LeadDetails = {
  visit: Journey | null;
  history: LeadHistory[];
  bookings: LeadBooking[];
  lab: LeadLab | null;
  /** Parts that couldn't be read. */
  missing: LeadPart[];
};

const BOOKING_COLUMNS = "id, service_slug, attendee_name, start_time, cal_status, payment_status";

/** An exact, case-insensitive match: `_` and `%` in an email are not wildcards. */
const exact = (email: string) => email.replace(/[\\%_]/g, (c) => `\\${c}`);

type LabRow = { id: string; card_drawn: string; created_at: string | null; consent_text_version: string | null };
type BirthRow = { birth_date: string; birth_time: string | null; birth_place_text: string; positions: StoredChart | null };

/** Birth details are only read once the stored consent version is known to allow it. */
async function loadLab(supabase: SupabaseClient, email: string): Promise<LeadLab | null> {
  const [profile] = await rows<LabRow>(
    supabase.from("lab_profiles").select("id, card_drawn, created_at, consent_text_version").ilike("email", exact(email)).is("deleted_at", null).limit(1),
  );
  if (!profile) return null;
  const [votes, births] = await Promise.all([
    rows<{ vote: number | null }>(supabase.from("lab_reading_feedback").select("vote").eq("lab_profile_id", profile.id).order("created_at", { ascending: false }).limit(1)).catch((e) => {
      console.error("[admin/leads] votes read failed:", e instanceof Error ? e.message : "unexpected error");
      return [];
    }),
    allowsPersonalFollowUp(profile.consent_text_version)
      ? rows<BirthRow>(supabase.from("lab_profiles").select("birth_date, birth_time, birth_place_text, positions").eq("id", profile.id).is("deleted_at", null))
      : [],
  ]);
  const b = births[0];
  return {
    card_drawn: profile.card_drawn,
    created_at: profile.created_at,
    vote: votes[0]?.vote ?? null,
    birth: b
      ? {
          date: b.birth_date,
          time: b.birth_time,
          place: b.birth_place_text,
          sun: b.positions ? signFieldForMailerLite(b.positions, "Sun") : "",
          moon: b.positions ? signFieldForMailerLite(b.positions, "Moon") : "",
          rising: b.positions?.rising ?? "",
        }
      : null,
  };
}

async function rows<T>(query: PromiseLike<{ data: unknown; error: { code?: string } | null }>): Promise<T[]> {
  const { data, error } = await query;
  if (error) throw new Error(error.code ?? "unknown");
  return (data ?? []) as T[];
}

export async function loadLeadDetails(supabase: SupabaseClient, leadId: string): Promise<LeadDetails | null> {
  const lead = await supabase.from("leads").select("id, email, session_key").eq("id", leadId).maybeSingle();
  if (lead.error) throw new Error(`lead read failed, code ${lead.error.code}`);
  if (!lead.data) return null;
  const { email, session_key } = lead.data as { email: string; session_key: string | null };

  const missing: LeadPart[] = [];
  const part = async <T>(name: LeadPart, fallback: T, read: () => Promise<T>): Promise<T> => {
    try {
      return await read();
    } catch (e) {
      console.error(`[admin/leads] ${name} read failed:`, e instanceof Error ? e.message : "unexpected error");
      missing.push(name);
      return fallback;
    }
  };

  const [visit, history, bookings, lab] = await Promise.all([
    part<Journey | null>("visit", null, async () => (session_key ? ((await loadJourneysFor(supabase, [session_key]))[0] ?? null) : null)),
    part<LeadHistory[]>("history", [], () =>
      rows(supabase.from("lead_events").select("id, type, occurred_at").eq("lead_id", leadId).order("occurred_at", { ascending: false }).limit(100)),
    ),
    // Bookings made outside /apply carry no lead_id, so match on the email too.
    part<LeadBooking[]>("bookings", [], async () => {
      const [byLead, byEmail] = await Promise.all([
        rows<LeadBooking>(supabase.from("bookings").select(BOOKING_COLUMNS).eq("lead_id", leadId)),
        rows<LeadBooking>(supabase.from("bookings").select(BOOKING_COLUMNS).ilike("attendee_email", exact(email))),
      ]);
      const all = Array.from(new Map([...byLead, ...byEmail].map((b) => [b.id, b])).values());
      return all.sort((a, b) => (b.start_time ?? "").localeCompare(a.start_time ?? ""));
    }),
    part<LeadLab | null>("lab", null, () => loadLab(supabase, email)),
  ]);
  return { visit, history, bookings, lab, missing };
}
