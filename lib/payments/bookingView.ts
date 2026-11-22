// Pure display helpers for /admin/bookings.

import type { Booking } from "@/lib/payments/types";

export function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

export function paymentSummary(b: Booking): string {
  if (b.payment_status === "unpaid") return "Unpaid";
  if (b.payment_status === "manual") {
    return b.payment_method_note ? `Paid manually · ${b.payment_method_note}` : "Paid manually";
  }
  const currency = b.currency ?? "eur";
  let text = b.amount_paid_cents !== null ? formatMoney(b.amount_paid_cents, currency) : "Paid";
  if (b.promo_code) {
    text += ` · ${b.promo_code}`;
    if (b.discount_cents) text += ` (−${formatMoney(b.discount_cents, currency)})`;
  }
  return text;
}

/**
 * A paid sale with no Cal booking by design (Q1 Lab, recordLeadPayment): stored as
 * accepted. A truly unmatched payment stays "pending" until Gabs links it.
 */
export function isProgrammePayment(b: Booking): boolean {
  return b.cal_uid === null && b.cal_status === "accepted";
}

/** A Stripe payment we couldn't match to a Cal booking. */
export function isUnmatchedPayment(b: Booking): boolean {
  return b.cal_uid === null && !isProgrammePayment(b);
}

export function needsAttention(b: Booking): boolean {
  if (isProgrammePayment(b)) return false;
  if (isUnmatchedPayment(b)) return true;
  // Paid but no session: likely needs a refund.
  if (b.payment_status !== "unpaid" && (b.cal_status === "rejected" || b.cal_status === "cancelled")) {
    return true;
  }
  if (b.cal_status === "pending") return true;
  return false;
}

export function isUpcoming(b: Booking, now: Date = new Date()): boolean {
  if (!b.start_time) return false;
  if (b.cal_status === "cancelled" || b.cal_status === "rejected") return false;
  return new Date(b.start_time).getTime() >= now.getTime();
}
