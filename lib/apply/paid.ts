// Server-only by convention. The "lp_paid" lead event for the /apply scorecard,
// written when a Q1 Lab payment (client_reference_id "lead_<uuid>") arrives. Never throws.
import type { SupabaseClient } from "@supabase/supabase-js";

export async function recordLeadPaid(
  admin: SupabaseClient,
  p: { leadId: string; stripeSessionId: string; amountCents: number | null; currency: string | null },
): Promise<void> {
  try {
    const ins = await admin.from("lead_events").insert({
      lead_id: p.leadId,
      type: "lp_paid",
      detail: { amount_cents: p.amountCents, currency: p.currency },
      source: "stripe",
      dedupe_key: `lp_paid:${p.stripeSessionId}`,
    });
    // 23505 = replayed webhook; 23503 = no such lead (the id didn't resolve).
    if (ins.error && ins.error.code !== "23505") console.error("[apply] lp_paid insert failed, code", ins.error.code);
  } catch {
    console.error("[apply] recordLeadPaid failed: unexpected error");
  }
}
