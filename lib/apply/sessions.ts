// Server-only by convention. The paid single sessions offered on /apply to people who say the Q1 Lab
// is out of their budget: name, price, length and booking come from the `services` table, the
// one-line need from content/apply/landing.ts. Same approach as lib/lab/offers.ts.
import type { SupabaseClient } from "@supabase/supabase-js";
import { OUT_OF_BUDGET_UI } from "@/content/apply/landing";
import { serviceCta, type ServiceCta } from "@/lib/services";
import type { Service } from "@/types";

export type ApplySession = {
  slug: string;
  need: string;
  name: string;
  /** In euros, as in the services table. */
  priceLabel: string;
  duration: string | null;
  cta: Extract<ServiceCta, { kind: "booking" | "external" }>;
};

/** Few visitors reach these, so a slow lookup must not hold up the page for everyone. */
const TIMEOUT_MS = 1500;

/**
 * Active sessions in content order. Rows that are missing, inactive, unpriced or can't be booked
 * are dropped. Never throws: on an error or a slow reply it returns [] and the form links to the
 * services on the homepage instead.
 */
export async function loadApplySessions(
  getClient: () => Promise<Pick<SupabaseClient, "from">>,
  timeoutMs = TIMEOUT_MS,
): Promise<ApplySession[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<ApplySession[]>((resolve) => {
    timer = setTimeout(() => {
      console.error("[apply] sessions lookup timed out");
      resolve([]);
    }, timeoutMs);
  });
  try {
    return await Promise.race([read(getClient), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

async function read(getClient: () => Promise<Pick<SupabaseClient, "from">>): Promise<ApplySession[]> {
  try {
    const client = await getClient();
    const { data, error } = await client
      .from("services")
      .select("*")
      .in("slug", OUT_OF_BUDGET_UI.sessions.map((s) => s.slug))
      .eq("is_active", true);
    if (error || !Array.isArray(data)) {
      console.error("[apply] sessions lookup failed, code", error?.code);
      return [];
    }
    const rows = data as Service[];
    return OUT_OF_BUDGET_UI.sessions.flatMap(({ slug, need }) => {
      const row = rows.find((r) => r.slug === slug && r.is_active);
      if (!row) return [];
      const cta = serviceCta(row);
      const priceLabel = row.price_label?.trim() || (row.price ? `€${row.price}` : null);
      if (!priceLabel || (cta.kind !== "booking" && cta.kind !== "external")) return [];
      return [{ slug, need, name: row.name, priceLabel, duration: row.duration?.trim() || null, cta }];
    });
  } catch {
    console.error("[apply] sessions lookup failed");
    return [];
  }
}
