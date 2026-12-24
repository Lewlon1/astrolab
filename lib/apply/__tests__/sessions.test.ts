import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OUT_OF_BUDGET_UI } from "@/content/apply/landing";
import { CTA_LABELS } from "../journeys";
import { loadApplySessions } from "../sessions";

const row = (slug: string, over: Record<string, unknown> = {}) => ({
  slug, name: slug.toUpperCase(), tag: null, price: 1, price_label: "€1", duration: "10 minutes", is_active: true,
  booking_url: `https://cal.com/lab/${slug}`, payment_url: `https://buy.stripe.com/${slug}`, ...over,
});
const client = (result: unknown) => async () => {
  const q = { select: () => q, in: () => q, eq: () => q, then: (done: (v: unknown) => void) => done(result) };
  return { from: () => q } as never;
};
const SLUGS = OUT_OF_BUDGET_UI.sessions.map((s) => s.slug);

describe("loadApplySessions", () => {
  beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  it("takes name, price and length from the table, in content order, with the payment link", async () => {
    const got = await loadApplySessions(client({ data: [...SLUGS].reverse().map((s) => row(s)), error: null }));
    expect(got.map((s) => s.slug)).toEqual(SLUGS);
    for (const s of got) {
      expect(s).toMatchObject({ name: s.slug.toUpperCase(), priceLabel: "€1", duration: "10 minutes" });
      expect(s.cta).toMatchObject({ kind: "booking", target: { kind: "cal", paymentUrl: `https://buy.stripe.com/${s.slug}` } });
    }
  });

  it("drops sessions that are inactive, unpriced or can't be booked", async () => {
    const data = [
      row("astro-psyche-blend", { is_active: false }),
      row("solar-return-session", { booking_url: null, payment_url: null }),
      row("stellar-insights", { price: null, price_label: null }),
    ];
    expect(await loadApplySessions(client({ data, error: null }))).toEqual([]);
  });

  it("returns nothing, rather than throwing or waiting, when the lookup fails", async () => {
    expect(await loadApplySessions(client({ data: null, error: { code: "42P01" } }))).toEqual([]);
    expect(await loadApplySessions(async () => Promise.reject(new Error("no env")))).toEqual([]);
    expect(await loadApplySessions(() => new Promise(() => {}), 5)).toEqual([]);
  });

  it("every session has a label in the visit timeline", () => {
    for (const slug of [...SLUGS, "services"]) expect(CTA_LABELS[`out_of_budget_${slug}`]).toBeTruthy();
  });
});
