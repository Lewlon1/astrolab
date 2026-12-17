"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getCalApi } from "@calcom/embed-react";
import { track } from "@/lib/analytics/track";
import { getBookingIntent } from "@/lib/analytics/bookingIntent";
import { trackSchedule } from "@/lib/fbpixel";

/**
 * Captures CONFIRMED bookings client-side, for free.
 *
 * Cal.com's embed fires a `bookingSuccessful` event on the parent window when a
 * booking completes; we record it as a `booking_confirmed` conversion, attributed
 * to the service the visitor last clicked "Book" on (see AnalyticsContext).
 * Stripe Payment Link payments complete off-site and are not captured here (that
 * would need a Stripe webhook — Phase 2). Mounted once in the public layout.
 *
 * Also warms the Cal booker for every Cal button on the current page, so the
 * popup isn't a blank overlay for several seconds on a cold mobile connection.
 */
export default function BookingConversionListener() {
  const pathname = usePathname();

  useEffect(() => {
    let cal: Awaited<ReturnType<typeof getCalApi>> | undefined;
    const onBooking = () => {
      const serviceSlug = getBookingIntent() ?? undefined;
      track("conversion", "booking_confirmed", {
        via: "cal_embed",
        service_slug: serviceSlug,
      });
      trackSchedule(serviceSlug);
    };
    (async () => {
      cal = await getCalApi();
      cal("on", { action: "bookingSuccessful", callback: onBooking });
    })();
    return () => {
      cal?.("off", { action: "bookingSuccessful", callback: onBooking });
    };
  }, []);

  // Assets-only preload (no prerendered iframe), so it stays light on mobile.
  // Re-run per route: each page renders its own set of Cal buttons.
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const links = new Set(
        Array.from(document.querySelectorAll<HTMLElement>("[data-cal-link]"))
          .map((el) => el.dataset.calLink)
          .filter((l): l is string => !!l)
      );
      if (cancelled || links.size === 0) return;
      const cal = await getCalApi();
      links.forEach((calLink) => cal("preload", { calLink }));
    };
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(run, { timeout: 3000 })
        : window.setTimeout(run, 1500);
    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idle);
      } else {
        window.clearTimeout(idle);
      }
    };
  }, [pathname]);

  return null;
}
