// Remembers which service the visitor last clicked "Book" on, so the Cal
// `bookingSuccessful` event (which carries no service) can be attributed.
// Kept in sessionStorage so it survives the Cal popup and SPA navigation.

const KEY = "apl.booking.intent";

export function setBookingIntent(serviceSlug: string): void {
  try {
    window.sessionStorage.setItem(KEY, serviceSlug);
  } catch {
    // sessionStorage unavailable (private mode) — attribution is best-effort
  }
}

export function getBookingIntent(): string | null {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}
