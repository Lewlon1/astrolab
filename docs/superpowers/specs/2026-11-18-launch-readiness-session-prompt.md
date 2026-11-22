# Session prompt: launch readiness, build session 2 (payments, chase email, gift page)

Written 18 Nov 2026. Paste everything below the line into a fresh session.

Source plans: Acquisition Bible v3 (https://claude.ai/artifact/QVyVGxoHH1pvHUmE4GNdHa, tab "v3 Holiday plan")
and the Website readiness plan (https://claude.ai/artifact/79KAzotPphK396idJq6eyq). Readiness changes 1–3, 6
(code), 7 (code) and 10 are already built on `feat/apply-lp` (commits `0904524`, `6a4f648`). This session
builds what is left in code, in deadline order.

---

You're working on the Astro Psyche Lab site (Next.js 14, Supabase, Cal.com, Stripe, MailerLite). Ads for the
Q1 Lab (£429 / $549) go to Meta review on **Fri 20 Nov** and first calls start **Tue 24 Nov**. Build the four
tasks below, in order. Stop after Task 2 if time runs short: Tasks 1–2 are due 20 Nov, Tasks 3–4 by 25 Nov.

## Step 0: set up and map

- The repo is in iCloud and tooling hangs on evicted files. Make a git worktree in your scratchpad, branch
  `claude/launch-session-2` off `origin/feat/apply-lp`, run `npm ci` there, and do all work and commits there.
- Read `SESSION_NOTES_astro_psyche_lab.md` from "### /apply page A for the Q1 Lab" to the end.
- Confirm these before planning (they were true on 18 Nov):
  - `lib/payments/stripePayment.ts` sets `paid: session.payment_status === "paid"`.
  - `app/api/webhooks/stripe/route.ts` treats any session with a `client_reference_id` as a Cal booking payment,
    then calls `confirmInCal`.
  - `supabase/sql/lp_variants_v1.sql` (adds `bookings.lead_id` and the `leads` experiment columns) has **not**
    been run on production.
  - `components/TarotDeck.tsx` always shows `fallbackDuration`; Cosmic Alliance says "120 min + follow-up"
    while the `services` row says "90 min".

## Hard rules

1. No migrations or writes to production. `.env.local` points at production Supabase and the real MailerLite
   key: run the dev server with placeholder Supabase/MailerLite/Stripe env and test write routes with mocked
   route tests. Any schema change is a raw SQL file in `supabase/sql/` that Lewis runs by hand.
2. Do not touch `app/(public)/lab/`, `components/lab/`, `content/lab/` or `lib/lab/`.
3. No banned words in any copy (the do-not-say list in v3 section 5; `content/apply/__tests__` has the check).
4. All new copy is marked `// DRAFT — Gabs to rewrite in her voice`.
5. Never log emails, names or answers. Log fixed strings and error codes only.
6. Verify with `npx tsc --noEmit`, `npx vitest run` and `npx next lint` before each commit. Commit per task. Don't
   push or open a PR until Lewis asks.

## Task 1 (due Fri 20 Nov): record Q1 Lab payments against the lead

Readiness change 8, plus the zero-total gap from change 9.

Gabs sends the Q1 Lab Stripe Payment Link during the call. Lewis will send it with
`?client_reference_id=lead_<lead uuid>&prefilled_email=<email>`. Today that would be misread as a Cal booking:
the webhook would insert a `bookings` row with `cal_uid = "lead_…"` and `cal_status = "pending"`, then
`confirmInCal` would call Cal with a uid that doesn't exist.

Build:
1. In the payment parsing, recognise a `client_reference_id` that starts with `lead_` followed by a UUID. Return
   it as a lead payment (lead id set, `calUid` null) instead of a booking payment.
2. In the Stripe webhook, record a lead payment as a `bookings` row with no `cal_uid`, `service_slug` taken from
   the Payment Link's metadata if present (else `q1-lab`), `cal_status = 'accepted'` (no Cal event to confirm;
   the CHECK allows only pending/accepted/rejected/cancelled), the payment fields, and `lead_id`. Never call Cal
   for it. If the `lead_id` column doesn't exist yet (Postgres 42703 / PostgREST PGRST204), retry without it and
   log a fixed string, following `upsertApplyLead` in `lib/apply/events.ts`. A sale must never be lost.
3. Treat `payment_status === "no_payment_required"` as paid when `amount_total === 0`. Today a 100%-off promo code
   (a full-value gift card) leaves the booking unconfirmed. Stripe fires `checkout.session.completed` for these.
4. Add a lead event `lp_paid` with `{ amount_cents, currency }` when the lead id resolves, for the scorecard.
5. Write the link format and an example into `docs/BOOKING_PAYMENTS_SETUP.md` under a new "Q1 Lab payments"
   heading, including: create one Payment Link per currency, add metadata `service=q1-lab`, and never put
   anything but the lead id in `client_reference_id`.

Tests: lead prefix parsed; malformed `lead_x` ignored and treated as before; lead payment never calls Cal;
missing-column fallback; zero-total paid; replayed webhook is idempotent (same Stripe session twice → one row).

## Task 2 (due Fri 20 Nov): let the chase email skip people who booked

Readiness change 4, code part. Lewis builds the one-email automation in MailerLite on "Apply — complete"; it
must not reach people who already booked.

Build: in `recordLpBooking` (`lib/apply/booking.ts`), after the booking is recorded, add the attendee to a new
MailerLite group from `MAILERLITE_APPLY_BOOKED_GROUP_ID` ("Apply — booked") and remove them from
"Apply — complete", reusing the helpers in `lib/apply/mailerlite.ts`. Use the attendee email from the Cal payload
(`lib/payments/calWebhook.ts` already parses it). Never throw; a missing env var logs a fixed string and skips.
Add the new env var to the "New env vars" list in the session notes.

Tests: booked → group add + remove called; env unset → skipped, booking still recorded; MailerLite failure →
webhook still returns 200.

## Task 3 (due Wed 25 Nov): gift card page, English and Spanish

Readiness change 9. Gift cards are made by hand (Stripe Payment Link → Canva PDF → a Stripe promotion code), so
the page must not promise "instant" delivery.

Build `/gift` in `app/(public)/gift/page.tsx` with copy in `content/gift.ts`:
- Three amounts from content (`€25`, `€65`, `€75`; amounts are OQ 10, so keep them editable in one place), each
  with its Payment Link URL from content. A null URL hides that button and shows "Email us" with
  `BRAND.site.email`.
- `deliveryPromise` in content, default `null`, shown only when set (Gabs decides the wording; the plan suggests
  "by 10:00 the next morning").
- Which services a card covers, 12-month validity, no cash refunds, linked to a terms anchor on `/privacy` or a
  short section on the page. All draft.
- English and Spanish through `LangText` / `useLang`, matching the rest of the public site.
- Link it from the footer and replace the FAQ answer "Yes! Email me for a gift voucher." in
  `components/services/faqItems.ts` with a link to `/gift` (EN and ES).
- Add `/gift` to `app/sitemap.ts`. Track clicks on each buy button as `click` / `cta_gift_buy` with
  `{ amount }`.

Check on a 375 px phone and at desktop width in both languages.

## Task 4 (due Wed 25 Nov): service card facts agree

Readiness change 11. Only Gabs knows Cosmic Alliance's real length. Add a one-line TODO at the
`cosmic-alliance` `fallbackDuration` in `components/TarotDeck.tsx` and change it to match the `services` table
("90 min" / "90 min") unless Lewis says otherwise in the session. Do not change any other homepage card. The two
"Most popular" tags and the missing Spanish fields live in the `services` table: list them in the session notes
as admin edits for Gabs, don't change data.

## Not in this session

- Readiness change 12 (Lab gate logging) touches `components/lab` and `app/api/lab`: waits for Lewis's call.
- Running `lp_variants_v1.sql`, deleting the 6 test bookings (`docs/maintenance/2026-10-08-remove-test-bookings.sql`),
  Cal.com's 7-day booking window, the MailerLite automation and the Lighthouse run on the preview: manual steps
  for Lewis. List them at the end of your summary with the exact order (SQL before the fake-person test on 20 Nov).

## Finish

Append a dated section to `SESSION_NOTES_astro_psyche_lab.md`: files touched, env vars added, what was tested
and how, what wasn't verified against live Stripe / Cal / MailerLite, and lessons learned.
