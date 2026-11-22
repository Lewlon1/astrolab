import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PaymentInfo } from "@/lib/payments/types";

const LEAD = "3f2b8a1c-1d2e-4f5a-9b6c-7d8e9f0a1b2c";

const h = vi.hoisted(() => ({
  payment: null as unknown as PaymentInfo,
  events: [] as { table: string; row: Record<string, unknown> }[],
  confirm: vi.fn(async () => {}),
  repo: null as unknown,
}));

vi.mock("@/lib/payments/stripePayment", () => ({
  stripe: () => ({}),
  verifyStripeEvent: () => ({ type: "checkout.session.completed", data: { object: { id: h.payment.stripeSessionId } } }),
  loadPayment: async () => h.payment,
}));
vi.mock("@/lib/payments/calApi", () => ({ calApi: () => ({ confirm: h.confirm, decline: vi.fn() }) }));
vi.mock("@/lib/payments/supabaseRepo", () => ({ supabaseBookingsRepo: () => h.repo }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => ({
      insert: async (row: Record<string, unknown>) => {
        h.events.push({ table, row });
        return { error: null };
      },
    }),
  }),
}));

import { memoryRepo } from "@/lib/payments/memoryRepo";
import { POST } from "./route";

const req = () =>
  new Request("http://x/api/webhooks/stripe", { method: "POST", headers: { "stripe-signature": "sig" }, body: "{}" }) as never;

const leadPayment = (over: Partial<PaymentInfo> = {}): PaymentInfo => ({
  calUid: null,
  leadId: LEAD,
  serviceSlug: "q1-lab",
  stripeSessionId: "cs_lead_1",
  paid: true,
  isBookingPayment: true,
  amountCents: 54900,
  currency: "usd",
  promoCode: null,
  discountCents: null,
  email: "x@example.test",
  name: "X",
  ...over,
});

describe("/api/webhooks/stripe — Q1 Lab lead payments", () => {
  beforeEach(() => {
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    h.events = [];
    h.confirm.mockClear();
    h.repo = memoryRepo();
  });

  it("records the payment against the lead, logs lp_paid, and never calls Cal", async () => {
    h.payment = leadPayment();
    const res = await POST(req());
    expect(res.status).toBe(200);
    const rows = (h.repo as ReturnType<typeof memoryRepo>).rows;
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ cal_uid: null, lead_id: LEAD, cal_status: "accepted", payment_status: "paid" });
    expect(h.confirm).not.toHaveBeenCalled();
    expect(h.events).toEqual([
      {
        table: "lead_events",
        row: expect.objectContaining({ lead_id: LEAD, type: "lp_paid", detail: { amount_cents: 54900, currency: "usd" }, dedupe_key: "lp_paid:cs_lead_1" }),
      },
    ]);
  });

  it("is idempotent: the same Stripe session twice gives one row and one event", async () => {
    h.payment = leadPayment();
    await POST(req());
    await POST(req());
    expect((h.repo as ReturnType<typeof memoryRepo>).rows).toHaveLength(1);
    expect(h.events).toHaveLength(1);
  });

  it("records a zero-total (gift card) lead payment", async () => {
    h.payment = leadPayment({ amountCents: 0, promoCode: "GIFT-FULL" });
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect((h.repo as ReturnType<typeof memoryRepo>).rows[0]).toMatchObject({ amount_paid_cents: 0, payment_status: "paid" });
  });

  it("still confirms a normal Cal booking payment", async () => {
    h.payment = leadPayment({ leadId: null, calUid: "cal_1", serviceSlug: null, stripeSessionId: "cs_cal_1" });
    await POST(req());
    expect(h.confirm).toHaveBeenCalledWith("cal_1");
    expect(h.events).toHaveLength(0);
  });
});
