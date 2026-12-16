# Astro Psyche Lab — V1 Public Redesign

**Session date:** 2026-04-14
**Branch:** `astrolab-V1` (created off `main`)
**Status:** Ready for review + manual SQL + Vercel preview deploy

---

## Summary

Full public-facing visual overhaul delivered without touching admin, API, Supabase, MailerLite, ManyChat, or Calendly integrations. Port of `astro_psyche_lab_v4.html` into the existing Next.js 14 (App Router) app structure.

- New **sunset palette** via CSS custom properties
- New **typography stack**: Cormorant Garamond (serif), Outfit (sans), Syne (display)
- **Bilingual EN/ES toggle** (React Context, localStorage-persisted)
- **Interactive 5-card tarot deck** driven by `services` table
- **Founder section** placed before service tarot deck
- **Soul Guided Travel Magazine** — new product section (+ SQL insert provided)
- **Dark blog preview** section on homepage with pillar-coded tags
- Restyled `/about`, `/services`, `/blog`, `/book`, `/events`
- `LeadCaptureForm` → `/api/leads` integration preserved (verified: `201 Created`)

---

## Files modified

```
app/(public)/about/page.tsx
app/(public)/blog/[slug]/page.tsx
app/(public)/blog/page.tsx
app/(public)/book/page.tsx
app/(public)/events/page.tsx
app/(public)/layout.tsx          — wraps children in <LangProvider>
app/(public)/page.tsx            — recomposed with new sections
app/(public)/services/page.tsx
app/globals.css                  — full sunset palette + new component styles
app/layout.tsx                   — new Google Fonts (Cormorant, Outfit, Syne)
components/BlogPostCard.tsx
components/BlogPostList.tsx
components/CalendlyBooking.tsx   — tabs restyled; Script integration unchanged
components/EventCard.tsx
components/FAQ.tsx
components/PageHero.tsx
components/PastEventsSection.tsx
components/ServiceCard.tsx
components/ShareButtons.tsx
components/SiteFooter.tsx        — single-line ink-black footer
components/SiteHeader.tsx        — new nav (About/Sessions/Travel Magazine/Reviews/Blog/Book Now), gold "Lab" logo, lang toggle inline
tailwind.config.ts
```

## Files created

```
context/LangContext.tsx          — Lang context + localStorage persistence
components/LangText.tsx          — <LangText en="…" es="…" /> helper
components/LangToggle.tsx        — EN/ES pill
components/Reveal.tsx            — IntersectionObserver scroll reveal
components/Hero.tsx              — hero with gradient bg + 4 animated orbs
components/JungRibbon.tsx        — deep-brown quote ribbon
components/Founder.tsx           — Gabs' bio w/ astro-tag + stats
components/TarotDeck.tsx         — 5 flip cards driven by Supabase services
components/MagazineDetail.tsx    — Travel Magazine feature section
components/Testimonials.tsx      — horizontal scroll (falls back to demo data)
components/BlogPreview.tsx       — dark 3-post preview section
components/HomeCTA.tsx           — gradient booking CTA
components/LeadCaptureSection.tsx — sunset-wrapper around existing LeadCaptureForm

public/images/The_fool.JPG
public/images/The_sun.JPG
public/images/The_star.jpg
public/images/The_empress.JPG
public/images/The_wheel_of_fortune.JPG
public/images/Website_profile.png

sql/astrolab-v1-services.sql     — NOT executed; run manually in Supabase SQL editor
```

## Files NOT touched (by design)

- `app/admin/**` (all admin pages + components)
- `app/api/**` (including `/api/leads`)
- `lib/supabase/**`
- `lib/bedrock.ts`, `lib/brave-search.ts`, `lib/constants.ts`, `lib/jsonld.ts`, `lib/utils.ts`
- `middleware.ts`
- `supabase/migrations/**`
- `components/admin/**`
- `components/LeadCaptureForm.tsx`
- `components/ManyChatScript.tsx`
- `.env.local`

Verified with `git diff main --name-only` — zero files in the above paths.

---

## SQL to run manually

File: `sql/astrolab-v1-services.sql`

Three statements wrapped in a transaction:
1. Rename existing €65 `Stellar Insights` → `Astro Psyche Blend`
2. Insert new `Stellar Insights` at €120
3. Insert new `Soul Guided Travel Magazine` at €75

**How to run:** Open Supabase Studio → SQL editor → paste file contents → Run. A rollback block is included as a commented-out section at the bottom for safety.

Until this SQL runs:
- The Sun card shows €65 (the fallback price, since `astro-psyche-blend` slug doesn't exist yet). After SQL it will still show €65 (correct — Astro Psyche Blend is €65).
- The Star card (Stellar Insights) shows €65 pre-SQL (the old €65 row hasn't been renamed yet). After SQL: €120.
- The Wheel card (Magazine) shows fallback €75 pre-SQL. After SQL: €75 from DB.

All card essence text and feature lists are hardcoded in `components/TarotDeck.tsx` so they display correctly regardless of SQL state.

---

## Verification outcomes

Dev server (`npm run dev`) runs cleanly on `localhost:3000`.

- ✅ Homepage renders in correct order: Hero → Jung ribbon → Founder → Tarot → Magazine → Testimonials → Lead capture → Blog preview → CTA
- ✅ EN/ES toggle in header swaps all bilingual strings (tested on homepage; persists to `localStorage['apl.lang']`)
- ✅ All 5 tarot cards flip on click; backs reveal correct tier / service name / price / essence quote / features / booking link
- ✅ Lead capture form submission: `POST /api/leads → 201 Created` (network panel confirmed)
- ✅ Admin login page (`/admin/login`) still renders with auth flow intact — visual change limited to font swap (Playfair → Cormorant on "ASTRO LAB" header)
- ✅ `/services` renders with sunset palette, cream cards, gold borders, coral prices
- ✅ `/about`, `/blog`, `/book`, `/events` restyled to match
- ✅ Mobile responsive (375px): tarot 2-per-row, nav collapses to hamburger, lang toggle visible alongside hamburger
- ✅ No client console errors after full reload
- ✅ `git diff --name-only main` reveals zero files in `app/admin`, `app/api`, `lib/supabase`, `supabase/migrations`, `middleware.ts`, `.env.local`

---

## Follow-ups

1. **Run the SQL** at `sql/astrolab-v1-services.sql` in Supabase Studio to apply the service data changes.
2. **Update Calendly URLs** for new services in `/admin/services` if Gabs wants different event types per tier (all three new rows default to the generic `/astropsychelabadmi/30min` link).
3. **Bilingual testimonials** — DB testimonials are currently single-language. The `Testimonials` component falls back to 3 bilingual demo cards if no DB testimonials are returned. To enable per-row bilingual content, add `quote_en` / `quote_es` columns to the `testimonials` table (schema change — out of scope for V1).
4. **Bilingual blog posts** — same pattern as above. Current v1 shows blog content in its stored language only.
5. **Deploy to Vercel preview** — push `astrolab-V1` to origin and open a PR against `main`; Vercel will generate a preview URL for Gabs to review before merging.
6. **Optional** — once V1 is live, consider migrating admin UI (font-heading class) to the new Cormorant stack for brand cohesion (currently admin uses the same font family but visually benefits from Playfair. Current admin remains functional but the heading face has shifted).

---

## Technical notes

- **LangContext** is a client-side React context; hydrates from `localStorage` on mount (SSR-safe via `useEffect`). Default language is EN.
- **TarotDeck** is a client component that receives `services: Service[]` as a prop from the server-rendered homepage. The homepage fetches only the 5 tarot slugs via `.in('slug', TAROT_SLUGS)`.
- **Scroll reveal** is implemented via a `Reveal` wrapper using IntersectionObserver (threshold 0.1, unobserves after first visibility).
- **Button classes** `.btn-primary`, `.btn-secondary`, `.btn-white` are defined in `globals.css` and used throughout — they're also used inline via `style` props in a few places for flexibility.
- **Tarot card back colour themes** map slug → theme class (`tc-fool`, `tc-sun`, `tc-star`, `tc-empress`, `tc-wheel`) — each sets the back background + feature bullet colour per v4 HTML.
- **Admin theme** (`.admin-theme` class, applied by `app/admin/layout.tsx`) still overrides the body `background-color` and text colour to the light admin palette. No admin regressions.
- **Fonts** are loaded once in `app/layout.tsx` via `next/font/google` and exposed as CSS variables; Tailwind `font-heading`, `font-body`, `font-display` utility classes map to those variables.

---

# Transit Planner Admin Tab — Phase 1

**Session date:** 2026-05-06
**Branch:** `claude/transit-planner-admin-SebCo`
**Status:** Architecture + UI shipped. Awaiting (1) prototype paste-in for real transit data, (2) Lewis to run two SQL files manually.

## What shipped

A fourth admin tool at `/admin/transits` with:

- Three-tab view switcher (Timeline · Calendar · Drafts), filter state shared across Timeline ↔ Calendar
- Timeline view (day-grouped agenda) and Calendar view (Mon-first month grid with type-coloured dots, popover on click, mobile fallback banner below 640px)
- Detail drawer (right slide-in) with sky reading + personal hits + two action buttons
- Single-post draft modal (pillar / format / language / angle pickers → Bedrock Sonnet → Save / Copy)
- 24-read horoscope bundle modal (one Bedrock call returns 12 signs × Sun/Rising; per-card copy + bundle save)
- "Copy prompt" fallback on both modals (uses the same builder the API uses)
- Drafts tab with separate sections for single-post drafts and horoscope bundles (bundles expand to show all 24 reads)
- Toast notifications, ConfirmModal for deletes, rate-limit timers (30s draft / 60s horoscope), error states with Copy Prompt fallback path always available

## What's deferred

- **Phase 2 work** (FastAPI Lambda Swiss Ephemeris endpoint, live personal-hit calculation, Vercel cron, natal-chart settings UI, edit-draft/edit-bundle modals, Calendar/MailerLite push, optional pre-generation cron) — all noted in the plan file, none built.

## Prototype paste-in pass

After the initial Phase 1 commit, Lewis supplied the full `transit_planner_v2.jsx` content. A second commit ported:

- **All 34 transit entries** verbatim into `lib/transits/transits-data.ts` (May 1 → October 26, 2026). Each entry is tagged `horoscopeable: boolean` per the rule (true for all lunations, ingresses, retrograde stations, and aspects with `intensity: 'major'`; false only for the one mid-intensity aspect, `mercury-square-nodes-may19`). Result: 33 of 34 transits are horoscopeable.
- **`buildDraftPrompt`** rewritten with the prototype's `buildPrompt()` text verbatim. The prototype emitted a single string (it called Anthropic Messages API directly). Here the same content is split into Bedrock's SYSTEM (voice + rules + pillar + format + language — stable per-call instructions) and USER (transit context + angle + "Output ONLY..." instruction). Concatenating SYSTEM + USER yields a prompt functionally equivalent to the prototype's original output, which is what the Copy Prompt button does.
- **`PersonalHit` type reshaped** to match the prototype's flat `{ aspect, planet, natal, meaning }` shape. The earlier Phase 1 type used a more structured `{ natalPoint, natalSign, natalDegree, aspect, orb, reading }` form that didn't match the prototype's free-form natal strings (e.g. `"Pisces 15°"`). `DetailDrawer.tsx` render updated to match.
- **Pillar definitions** in `buildDraftPrompt.ts` now name actual services with real €prices (Cosmic Quick Hit €25, Blend Reading €65, Stellar Reading €120, Cosmic Alliance €180, Star-Crossed €95) per the prototype's CONVERT pillar instruction.

## Files modified

```
components/admin/AdminNav.tsx                       — added Transits link
SESSION_NOTES_astro_psyche_lab.md                   — this section
```

## Files created

```
app/admin/transits/page.tsx                         — server shell
app/api/transit-draft/route.ts                      — Bedrock single-post (text)
app/api/transit-horoscope/route.ts                  — Bedrock 24-read bundle (JSON, with retry-on-validation-fail)

components/admin/transits/TransitsClient.tsx        — top-level orchestration
components/admin/transits/TimelineView.tsx
components/admin/transits/CalendarView.tsx
components/admin/transits/DraftsView.tsx
components/admin/transits/DetailDrawer.tsx
components/admin/transits/DraftModal.tsx
components/admin/transits/HoroscopeModal.tsx
components/admin/transits/TransitCard.tsx           — shared, supports `compact` for popovers
components/admin/transits/TodaySnapshot.tsx
components/admin/transits/MonthBar.tsx
components/admin/transits/FilterBar.tsx

lib/transits/types.ts
lib/transits/transits-data.ts                       — 3 placeholders + TODO
lib/transits/natal-chart.ts                         — placeholder GABS_NATAL + TODO
lib/transits/colors.ts                              — type → dot/badge colour
lib/transits/utils.ts                               — date helpers, filter, group, month grid
lib/transits/buildDraftPrompt.ts                    — shared client+server (no server-only imports)
lib/transits/buildHoroscopePrompt.ts                — shared client+server, supports `strict` retry mode

supabase/transit_drafts.sql                         — Lewis runs manually
supabase/transit_horoscopes.sql                     — Lewis runs manually
```

## Files NOT touched (by design)

- `app/admin/inspiration/**`, `app/admin/repurpose/**`, `app/admin/engagement/**` (all other admin tools)
- `lib/supabase/**`, `lib/bedrock.ts`, `lib/constants.ts`
- All other API routes (`/api/inspiration`, `/api/repurpose`, `/api/suggest-reply`, `/api/leads`)
- `supabase/migrations/**` (the two new tables ship as standalone `.sql` files for manual run, NOT as numbered migrations)
- `src/api_lambda/**` (reserved for Phase 2 Swiss Ephemeris work)

Verified via `git status` and the file list above — no edits outside scope.

## SQL to run manually

Two files in `supabase/`. Lewis: paste each into Supabase SQL editor → Run → confirm tables exist.

**`supabase/transit_drafts.sql`** — single-post drafts (`id, transit_id, transit_title, transit_date, pillar, format, language, angle, content, created_at`). RLS matches existing admin tables: `auth.role() = 'authenticated'` for all operations.

**`supabase/transit_horoscopes.sql`** — 24-read bundles (`id, transit_id, transit_title, transit_date, language, reads jsonb, created_at`). `reads` is a JSONB array of `{sign, placement, content}`. Same RLS pattern. Two indexes: `created_at DESC` and `transit_id`.

Until both are run: `/admin/transits` loads, Timeline + Calendar work, Bedrock Generate + Copy Prompt buttons work — but Save / Drafts tab fail with a toast error.

## Verification outcomes

- ✅ `npx tsc --noEmit` — clean
- ✅ `npx next lint` — no warnings or errors
- ✅ `npx next build` — clean compile, new routes registered (`/admin/transits` 12.7 kB / 171 kB First Load JS, `/api/transit-draft`, `/api/transit-horoscope`)
- ⏳ Browser smoke-test (filter → click transit on Timeline → drawer → draft → save → reload → delete; switch to Calendar → click day → popover → drawer; horoscope flow E2E) — gated on Lewis running the two SQL files. The Bedrock calls themselves should work without DB.
- ⏳ Regression check on Inspiration / Repurpose / Engagement — gated on Vercel preview or local dev server. Build passes for all of them, no shared imports were modified.

## Deviations from the original session prompt

1. **Path conventions.** Session prompt used `src/app/...` and `src/components/...`; repo has no `src/` dir. All paths above are correct for the actual layout.
2. **File layout split.** Session prompt colocated everything under `src/app/admin/transits/`. The actual codebase splits server pages (`app/admin/<tool>/page.tsx`) from client components (`components/admin/<Tool>Client.tsx`). New code follows the split convention and matches Inspiration/Repurpose/Engagement.
3. **Visual aesthetic.** Session prompt described "dark cosmic" admin (bg-midnight, text-cream, gold accents). Actual admin is the opposite — light/neutral white cards with `bg-deep` (#0f4e77) primary and `text-[#1a1a18]` body. New tool matches the existing admin exactly so it doesn't look orphaned.
4. **RLS wording.** Session prompt used `to authenticated using (true)`; existing tables use `FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (...)`. Both new tables use the existing wording for consistency.

## New patterns introduced (worth reusing)

- **Shared client+server prompt builders** at `lib/transits/buildDraftPrompt.ts` + `lib/transits/buildHoroscopePrompt.ts`. Pure functions, no server-only imports. The Copy Prompt button calls the same builder the API route does, so the fallback prompt (paste into Claude.ai) is byte-identical to what Bedrock would have received. First time this pattern's been used in the repo — could be applied to Inspiration / Repurpose later.
- **Right slide-in drawer** at `components/admin/transits/DetailDrawer.tsx`. Backdrop click + Escape close, body scroll lock, `translate-x` transition. Local for now — promote to `components/admin/ui/Drawer.tsx` if a second tool needs it.
- **Mon-first month grid** in `lib/transits/utils.ts:buildMonthGrid()` + `CalendarView.tsx`. Pure utility (no calendar library). Returns 42 cells with `{ date, inMonth }`. Reusable for any future calendar UI.
- **Bedrock JSON validation + retry** in `app/api/transit-horoscope/route.ts`. The existing `invokeModelJSON` helper strips fences but doesn't validate shape; this route adds a validator (length, all 24 unique sign+placement pairs, min content length) plus one stricter-prompt retry. If horoscope JSON proves stable in practice, the validator can stay; if not, this is the obvious place to harden.

## Outstanding TODOs

1. Run `supabase/transit_drafts.sql` and `supabase/transit_horoscopes.sql` in Supabase SQL editor.
2. Smoke-test E2E in dev / Vercel preview: filter → click transit (Timeline + Calendar) → drawer → draft → save → reload; switch to Calendar → click day → popover → drawer; click "Generate sign-by-sign read" on a major transit → verify all 24 reads come back, language toggle works → save bundle. Capture latency + JSON-validation reliability data for Phase 2 planning.
3. (Phase 2) Wire real birth data into `lib/transits/natal-chart.ts` and start replacing the hardcoded personal hits with live Swiss Ephemeris calculations.

---

## 2026-06-01 — Cal.com + Stripe booking (replaced Calendly)

**What changed**
- Mixed booking: 3 Cal popups (Blend/Stellar/Alliance) via `@calcom/embed-react` + 2 Stripe Payment Links (Quick Hit/Travel). Single `SERVICES` config in `lib/booking.ts`; `BookAction` dispatches by `kind` (cal → popup button, stripe → new-tab link).
- Payment handled inside Cal (Stripe app) / Stripe links. Site handles no money. **No Supabase changes.**

**Confirmed config**
- Cal username: `theastropsychelab`
- Cal events: `astro-psyche-blend` (45m/€65), `stellar-insights` (60m/€120), `cosmic-alliance` (90m/€180)
- Stripe links: Quick Hit €25 (…wI01), Travel €75 (…wI02)
- Stripe app on Cal events: **UNVERIFIED (human pre-flight)** | GCal connected: **UNVERIFIED** | test booking verified: **UNVERIFIED**

**Product decisions (asked, not in brief)**
- Homepage final CTA ("Book Your Session") → **scrolls to #tarot** (pick a reading), no longer a generic Calendly link.
- `/book` page → **grid of all 5 services** (Cal popups + Stripe), rendered from `SERVICES` (dropped the Supabase fetch; page is now static).

**Actual files touched**
- create: `lib/booking.ts`, `components/booking/CalBookButton.tsx`, `components/booking/BookAction.tsx`, `components/booking/BookingGrid.tsx`, `components/analytics/BookingConversionListener.tsx`
- modify: `components/TarotDeck.tsx` (v4 cards live — detail "Book Now" → `BookAction` by slug; removed per-card `calendly` fields), `components/MagazineDetail.tsx` (Order → Stripe travel; dropped `magazineCalendlyUrl` prop), `components/MagazinePreviewModal.tsx` (`calendlyUrl` prop → `orderUrl`, Stripe), `components/HomeCTA.tsx`, `app/(public)/book/page.tsx`, `components/ServiceCard.tsx` (mapped slugs → `BookAction`, else `/services/[slug]`), `app/(public)/page.tsx`, `app/(public)/layout.tsx`, `types/index.ts` (`calendly_click` → `booking_click`), `supabase/migrations/010_analytics_rpcs.sql` (funnel event name), `.env.local` (+`NEXT_PUBLIC_CAL_USERNAME`), `package.json` + lockfile (+`@calcom/embed-react`)
- delete: `components/CalendlyBooking.tsx`, `components/analytics/CalendlyConversionListener.tsx`
- **NOT touched:** `components/admin/ServiceEditForm.tsx` + `Service.calendly_url` (admin off-limits; DB column kept, just unused by public booking). No `react-calendly` dep and no `NEXT_PUBLIC_CALENDLY_*` vars ever existed.

**Lessons / gotchas**
- `@calcom/embed-react` **1.5.3**: uses the modern `cssVarsPerTheme` UI shape, and its `Record<Theme,…>` type requires **both `light` AND `dark`** keys (tsc errors with only `light`). Confirmed bookings captured via `cal("on", { action: "bookingSuccessful" })` — Cal does NOT use Calendly's `event_scheduled` postMessage.
- This same session had just shipped a first-party analytics layer that tracked a `calendly_click` conversion + a Calendly `event_scheduled` listener. Renamed the conversion to tool-agnostic `booking_click` (type union + funnel RPC + CTA `data-*`) and repointed the confirmed-booking listener to Cal's event, so the analytics funnel keeps working.
- `BookAction`/`CalBookButton` were widened beyond the brief (`label: ReactNode`, plus `style` and analytics `data-*` passthrough) to preserve each CTA's existing copy/inline styling and keep conversion tracking intact. Cal button gets `border:none; cursor:pointer` so the `<button>` looks identical to the old `<a>`.
- The "Supabase" MCP in this environment points at unrelated projects (CFO Prod/Staging), not astrolab — confirmed no DB work was needed or done.

**Verification**
- ✅ `tsc --noEmit` clean · ✅ `next lint` clean (only pre-existing photoshop/video-editor warnings) · ✅ `next build` clean (`/book` now static)
- ✅ dev smoke: `/` and `/book` → 200; homepage active card → `data-cal-link="theastropsychelab/stellar-insights"` + Stripe travel link; `/book` → all 3 Cal links + both Stripe links; **0** `calendly.com` on public pages; no console errors
- ⏳ Human pre-flight (NOT done here — needs Cal/Stripe dashboards): Stripe app + payment required on the 3 Cal events; GCal connected; birth-data booking questions (Alliance/synastry needs TWO people); Stripe links' birth-data fields + after-payment redirect + receipts; delete/hide old `cosmic-quick-hit` & `soul-guided-travel-magazine` Cal event types; verify public links in incognito.
- ⏳ Vercel: add `NEXT_PUBLIC_CAL_USERNAME=theastropsychelab` (Production + Preview); verify on a preview deploy before promoting.

**Still open**
- Star-Crossed (€95) — create Cal event + add `starCrossed` to `SERVICES` when ready.
- Cosmic Check-In (€45/mo) — recurring Stripe Payment Link + `checkIn` entry.
- Cal.com branding removal (Teams plan); Phase 2: Cal/Stripe webhooks → Supabase booking log.

---

# Meta Pixel install (site-wide base + PageView, Lead on newsletter)

**Session date:** 2026-06-01
**Status:** Built + verified locally (dev). Pending: add env var to Vercel; add consent gate before scaling EU spend.

## What changed
- **`.env.local`** — added `NEXT_PUBLIC_META_PIXEL_ID=991625123349743` (live "Astropsyche Lab" dataset; client-exposed, not a secret). **Must also be added to Vercel** (Production + Preview + Development) — not done from here.
- **`lib/fbpixel.ts`** (new) — typed `pageview()` / `track()` helpers that no-op if the env var is missing or `fbq` hasn't loaded (SSR/preview-safe). Exposes `FB_PIXEL_ID`.
- **`components/MetaPixel.tsx`** (new) — `"use client"`. Loads the standard base snippet via `next/script` (`strategy="afterInteractive"`), fires the first `PageView` in the init snippet, and re-fires `PageView` on App Router SPA navigations via a `usePathname`/`useSearchParams` effect guarded by a `useRef` (skips the first run → no double-count). `useSearchParams` sits inside a `<Suspense>` boundary (required for the static build). Includes the `<noscript>` fallback. Returns `null` when `FB_PIXEL_ID` is unset.
- **`app/layout.tsx`** — mounted `<MetaPixel />` as the first child of `<body>`, above `{children}` (alongside the existing `ManyChatScript` + Vercel `Analytics`).
- **`components/LeadCaptureForm.tsx`** — fires Meta `Lead` on the existing successful newsletter submit (`res.ok`). The internal first-party `track` name collides with the pixel helper, so the pixel one is imported aliased: `import { track as fbTrack } from "@/lib/fbpixel"`; fires `fbTrack("Lead", { content_name: "newsletter_signup" })` right after the existing `track("conversion","newsletter_signup")`.

## Decisions / deviations
- **Conversion chosen = newsletter signup** (`LeadCaptureForm`), the only true form-submit "Lead" on the landing page. Booking CTAs open Cal.com/Stripe and are `Schedule`/`InitiateCheckout` — deferred to Phase 2.
- **No pre-existing pixel** (no fbq/GTM/gtag/Vercel marketing integration) → added exactly one.
- **No cookie-consent banner exists.** Shipped the pixel ungated for testing; **immediate follow-up before scaling EU ad spend** = add a marketing-cookie consent gate and only render `<MetaPixel />` after acceptance (business is in Spain / EU traffic → GDPR/ePrivacy).

## Verification (local dev, Pixel network beacons + console)
- ✅ `fbq` loads on every page (real `fbevents.js` v2.9.330); pixel script present.
- ✅ `ev=PageView` → exactly **one** beacon per load; **one** per SPA route change (`/` → `/blog` → `/`), `useRef` guard suppresses the initial-load duplicate.
- ✅ `ev=Lead` (`cd[content_name]=newsletter_signup`, 200) fires once on newsletter submit (tested with a stubbed `/api/leads` 200 so no real lead row was created).
- ✅ No console errors / hydration warnings. `tsc --noEmit` clean.
- ✅ With `NEXT_PUBLIC_META_PIXEL_ID` unset, `MetaPixel` renders nothing and nothing throws.
- ℹ️ Observed `POST https://capig.datah04.com/events → 404` — a **Meta-side** Conversions API Gateway attempt configured on the dataset (`cdl=API_unavailable`), not from this code. Relevant to the Phase 2 CAPI work; harmless to the browser pixel.

## Still open
- Add `NEXT_PUBLIC_META_PIXEL_ID` to Vercel (all envs); verify on a preview deploy with Meta Pixel Helper + Events Manager → Test Events.
- Consent gate (above) before scaling spend.
- Phase 2: Conversions API (server-side), plus `ViewContent` / `InitiateCheckout` / `Purchase`/`Schedule` events.

---

# Cookie consent banner (gates Meta Pixel + ManyChat + CAPI)

**Session date:** 2026-06-01
**Status:** Built + verified locally (dev). Pixel ID already added to Vercel by owner this session.

## Decision
Simple **Accept / Reject** banner (equal weight) — GDPR/ePrivacy-valid prior-consent model. Marketing scripts load **only after Accept**. Choice persisted in `localStorage` (`apl.consent.marketing.v1` = `granted|denied`) and changeable/withdrawable anytime via a **Cookie Settings** link in the footer. Vercel Analytics is cookieless → left always-on.

## What changed
- **`context/ConsentContext.tsx`** (new) — `ConsentProvider` + `useConsent()` hook (`consent`, `marketingAllowed`, `bannerVisible`, `accept`, `reject`, `openSettings`). SSR-safe (starts `unset`/banner-hidden, hydrates from localStorage in an effect → no hydration mismatch). `reject()` also calls `window.fbq?.("consent","revoke")` to stop a pixel that already loaded earlier in the session (withdrawal). Also exports `hasMarketingConsent()` non-React reader for future server-bound CAPI checks.
- **`components/CookieConsentBanner.tsx`** (new) — bilingual (EN/ES via `LangText`) fixed bottom banner, editorial styling, equal-weight Reject (outline) / Accept (solid) + link to `/privacy`. Renders only when `bannerVisible`.
- **`components/CookieSettingsButton.tsx`** (new) — bilingual footer button → `openSettings()` re-opens the banner (withdraw must be as easy as give).
- **`components/MetaPixel.tsx`** — now gated: `if (!FB_PIXEL_ID || !marketingAllowed) return null`. Pixel + base PageView only mount after consent.
- **`components/ManyChatScript.tsx`** — gated the same way (third-party widget that can set cookies).
- **`app/layout.tsx`** — wrapped `<MetaPixel/> {children} <ManyChatScript/>` in `<ConsentProvider>` (Vercel `<Analytics/>` left outside, always-on).
- **`app/(public)/layout.tsx`** — renders `<CookieConsentBanner/>` inside `LangProvider` (bilingual; only on public routes — admin has no LangProvider and doesn't need tracking).
- **`components/SiteFooter.tsx`** — added `<CookieSettingsButton/>` under the copyright line.
- **`app/(public)/privacy/page.tsx`** (new) — plain-language, bilingual cookie/privacy notice with a table (Vercel Analytics / Meta Pixel / ManyChat), a Cookie Settings button, and a "review with your legal/GDPR advisor" note. Linked from the banner. **Not a full legal policy** — a factual starting point.

## Conversions API
No first-party server-side CAPI exists in the codebase (still Phase 2). The only CAPI path today is Meta's **CAPI Gateway** (`capig.datah04.com`) which is *fed by the browser pixel* — so gating the pixel automatically gates it. Verified: before consent there are **zero** facebook/capig requests; after Accept, `capig.datah04.com/events` fires. When real server-side CAPI is added, have the client pass `hasMarketingConsent()` to the API route and only forward on `true`.

## Verification (local dev)
- ✅ Fresh visitor: banner shown, `fbq` undefined, no `meta-pixel` script, no facebook/manychat/capig requests.
- ✅ Accept: banner hides, `localStorage=granted`, `fbevents.js` loads, `ev=PageView` (200), ManyChat script requested, `capig.datah04.com/events` fires.
- ✅ Reject (via footer Cookie Settings → Reject): `localStorage=denied`, `fbq('consent','revoke')` called, banner hides; reload → still no pixel.
- ✅ Choice persists across reloads (no re-prompt once decided).
- ✅ `/privacy` renders EN/ES; `tsc --noEmit` clean; `next lint` clean for new files; no console errors or hydration warnings.

## Notes / follow-ups
- **Stacking:** welcome-letter modal is `z-[1000]`, banner is `z-[100]` → on a true first visit the welcome letter shows first, then the banner is actionable after dismissing it. Pixel never fires pre-consent regardless. Trivial to flip if the banner should sit on top.
- `/privacy` copy should be reviewed/expanded by the owner's legal/GDPR advisor before scaling ad spend.

---

# CAPI Gateway: email Advanced Matching on Lead

**Session date:** 2026-06-01
**Status:** Built + verified locally. Owner set up the Conversions API **Gateway** in Events Manager (the `capig.datah04.com` endpoint the pixel already forwards to).

## Context
Owner enabled CAPI via the **Conversions API Gateway** path (not manual/code). The Gateway auto-mirrors browser pixel events server-side and dedupes by reusing the pixel's event ID — so no server code is needed in the app. Consent already covers it (gateway is fed by the consent-gated browser pixel; verified zero capig traffic before Accept). The one worthwhile code-side win was raising **Event Match Quality** by attaching the visitor's email to the Lead.

## What changed
- **`lib/fbpixel.ts`** — added `trackLead(email?)`. It normalises the email (`trim().toLowerCase()`) and calls `fbq("init", PIXEL_ID, { em })` to add Advanced Matching, then `fbq("track","Lead",{content_name:"newsletter_signup"})`. The Pixel SHA-256 hashes the email client-side (raw email never leaves the browser); the Gateway forwards the hash server-side. No-ops if fbq is absent (pre-consent).
- **`components/LeadCaptureForm.tsx`** — swapped `fbTrack("Lead", …)` for `trackLead(email)` on successful submit.

## Verification (local dev)
- Submitted the newsletter with `GabsTest@Example.com` (after Accept, with `/api/leads` stubbed → no real row).
- Lead beacon to `facebook.com/tr` carried `ud[em]=7fca3dc9…41d1a` — confirmed equal to `sha256("gabstest@example.com")` (normalized lowercase), NOT the raw mixed-case → normalization + hashing correct, raw email not sent.
- `capig.datah04.com/events` POST fired alongside the Lead → Gateway receives the hashed email server-side.
- No duplicate PageView from the re-init; `tsc` clean; no console errors.

## For the owner to verify in Events Manager (Gateway health)
- Data Sources → dataset `991625123349743` → Overview: PageView/Lead rows should show **both Browser + Server** connection methods, marked **Deduplicated**.
- Test Events: accept cookies on the live site, submit the newsletter → Lead should appear via Browser + Server; Lead's Event Match Quality should rise now that email is included.
- Watch for double-counting (2× per action) over the first day — shouldn't happen (gateway reuses event ID), but it's the red flag.
- Confirm ownership/trust of `capig.datah04.com` (non-Meta managed gateway domain).

## Phase 2 (still open)
- True first-party server-side CAPI from `/api/leads` (token + hashed email + shared `event_id`) if you ever drop the managed gateway — `hasMarketingConsent()` already exists to gate it.
- `ViewContent` / `InitiateCheckout` / `Schedule` events.

---

# Lead Queue + Daily Actions (admin tool #5)

**Session date:** 2026-08-07
**Status:** Built. Typecheck + `next build` clean, engine logic covered by a 46-assertion harness. **Not yet run against real data** — migration 013 has not been applied and MailerLite was unreachable from the build environment.

Schema ships as `supabase/migrations/013_lead_queue_daily_actions.sql`, following the repo's
numbered convention (012 was the previous highest). Like every migration in this project it is
**run by hand in the Supabase SQL editor** — the numbering is for ordering and review, not for
an automated runner. Nothing in it was executed by the session that wrote it.

## Discovery findings (Step 0)

**The v2 prompt's proposed schema substantially duplicated tables that already existed.** Confirmed by reading `supabase/migrations/*.sql` — 012 migrations, all applied.

| Proposed in prompt | Already existed | Decision |
|---|---|---|
| `lead_profiles` | `leads` (001) | Extend `leads` |
| `engagement_targets` | `engagement_accounts` (001, seeded in 008) | Extend `engagement_accounts` |
| `ritual_calendar` | — | Create (genuinely new) |

`leads.status` already carried the exact conversion ladder the Tier 1 logic needs
(`new / voice_note_sent / nurturing / booked / converted`), and migration 008 had already
seeded 10 curated Barcelona accounts — which is what Step 0 item 7 was going to ask Lewis
to supply. Both re-derived from scratch would have created two lead lists that drift apart,
with the admin dashboard still reading the old one.

**Three conflicts were escalated and decided by Lewis before any code was written:**
1. Extend the existing tables rather than adding parallel ones. ✅
2. Build at `/admin/lead-queue`; leave `/admin/leads` and `/admin/engagement` untouched. ✅
3. Reuse `MAILERLITE_API_KEY`; do not introduce `MAILERLITE_API_TOKEN`. ✅

**Other discovery notes:**
- MailerLite was **already integrated** at `app/api/leads/route.ts:50` under `MAILERLITE_API_KEY`.
  The prompt's proposed `MAILERLITE_API_TOKEN` would have been a second variable holding
  the same credential.
- **No service-role key exists** anywhere in the project. All admin writes go through the
  authenticated user session under the RLS convention from migration 007
  (`auth.role() = 'authenticated'`). New tables must ship matching policies or the tool
  silently reads empty — the delivered SQL includes them.
- `leads.source` had a CHECK constraint that **did not allow `'mailerlite'` or `'csv_import'`**.
  A sync would have failed on every insert. The SQL widens it. Easy thing to miss.
- Admin registration is a hardcoded `navLinks` array in `components/admin/AdminNav.tsx`.
  Auth is handled globally by `middleware.ts` → no per-page guard needed.
- Styling uses literal hex, not Tailwind tokens: cards are
  `bg-white border border-[#e8e5df] rounded-xl`, muted text `#6b6560`, faint `#b8b0a4`,
  primary button `bg-deep`.

## Blockers that could not be cleared in-session

- **MailerLite API is unverified.** `connect.mailerlite.com:443` is blocked by the sandbox
  network policy (proxy returns 403 to CONNECT). `lib/mailerlite.ts` is written from the
  published API docs, not an observed payload. Every field access is defensive and
  normalises to null rather than throwing, but **response shapes must be confirmed on the
  first real sync** — particularly `meta.next_cursor` paging and the `/activity` payload.
- **No real ManyChat CSV was provided**, and the brief said not to guess the column set.
  So the parser does not assume one: `lib/manychatCsv.ts` detects columns by alias, and the
  merge report lists every header it did **not** recognise so nothing is dropped silently.
  When a real export lands, add its headers to `FIELD_ALIASES` — do not rewrite the parser.
- **The referenced spec docs are not in this repo**: `RITUAL_SPEC_weekly_story_reply.md`,
  the Sunday batch playbook, and "kit patterns 3/4/6". The two seeded `ritual_calendar`
  rows and their `est_minutes` are provisional, and the kit-pattern references in the Tier 1
  reason strings are cited from the prompt, not verified against source.
- **Supabase MCP in this session pointed at a different account** (CFO Staging/Production).
  Schema was inventoried from migrations in-repo instead. No live introspection was possible.

## Schema decisions vs the proposal

- **`score` is not a column.** Scores are computed live on every request from
  `leads` + `lead_events` + `lead_scoring_config`. This is what makes acceptance criterion 6
  hold properly: editing a weight reorders the queue on the next request, with no re-sync
  *and* no stale cached column to reconcile.
- **`action_items.dedupe_key` + `UNIQUE (generated_for, dedupe_key)`** does the idempotency
  work. Lead actions use a stable key (`voice_note:<uuid>`); rituals and engagement are
  day-scoped (`comment_engage:<uuid>:<date>`). The first request of the day generates batch 1
  and concurrent refreshes cannot double-insert.
- **Skip suppression is derived, not stored.** Two skips of the same `dedupe_key` within
  7 days suppresses it — computed from `action_items` history, so no extra table.
- Added `action_items.target_id` (not in the proposal) so Tier 3 completions can stamp
  `engagement_accounts.last_engaged_at` and drive the rotation.
- Added `lead_events.dedupe_key` so re-syncing MailerLite cannot double-count activity.

## First impressions of the ranking

Cannot be assessed against real data yet — nothing has been synced. What the harness does
confirm about the engine's shape:

- With 12 conversion-worthy leads, the batch is 10 Tier 1 items, **zero filler**, and the
  banner reads "2 more conversion actions waiting after this".
- With one Tier 1 item and two oversized rituals, it returns **3 actions, not 10**, and says
  "Batch stopped at the 45-minute budget rather than padding it out. 3 actions today, not 10 —
  there was nothing real left to add."
- With nothing at all in the system it returns the 3 maintenance items and states plainly
  that the high-value work is done. Once those are used, it returns **zero** actions with
  "That is a finished day, not an empty one." The maintenance list is a **finite literal of
  three** — that is the structural reason the engine cannot manufacture a tenth action.

## Migration 013 failed on first real run — duplicate emails

The first attempt to apply 013 errored:

```
ERROR: 23505: could not create unique index "idx_leads_email_unique"
DETAIL: Key (lower(email))=(lonsdale744@gmail.com) is duplicated.
```

**Root cause: an unvalidated assumption.** The migration treated `leads.email` as though it
were already unique. It never has been — migration 001 declares it `text NOT NULL` with no
constraint, and `app/api/leads/route.ts` did a plain `INSERT`, so every repeat signup created
another row. This was inventoried from the migrations during discovery but the *absence* of a
unique constraint was not checked, only the column list.

**Fixes applied:**

1. **Section 7 — dedupe before indexing.** Collapses duplicate emails, choosing the survivor
   by furthest-along stage then oldest, so a `booked` row is never dropped for a `new` one.
   The survivor absorbs the earliest `created_at` and every non-null field the others had.
   Notes are **concatenated**, not COALESCEd — the first version of this lost hand-written
   notes whenever the survivor already had one, which the local test caught.
   It also re-points `lead_events` / `action_items` rows before deleting, which matters
   because `lead_events.lead_id` is `ON DELETE CASCADE` and the events would otherwise
   vanish silently.
2. **Plain column index, not an expression index.** All emails are lower-cased and the index
   moved from `lower(email)` to `(email)`. PostgREST's upsert can only name a *column* as its
   conflict target, so an expression index would have left the public form unable to upsert.
3. **`app/api/leads/route.ts` switched from `insert` to `upsert`** (`onConflict: "email"`,
   `ignoreDuplicates: true`). Without this the new unique constraint turns a returning
   subscriber into a visible error on the public newsletter form — a regression the migration
   would have caused. Technically the public site was out of scope, but shipping a known
   break because of a scope line would have been the wrong call. First-touch attribution is
   preserved (`ignoreDuplicates`), and the email is normalised before both the DB write and
   the MailerLite call.

### Second failure: the fix itself did not survive the Supabase SQL editor

The first fix used a helper table (`_lead_dedupe_plan`) plus a `DO $$ ... $$` block to
conditionally re-point child rows. It passed cleanly in local `psql` and then failed in the
dashboard with:

```
ERROR: 42P01: relation "_lead_dedupe_plan" does not exist
```

**Lesson: local `psql` is not a faithful model of the Supabase SQL editor.** Anything relying
on state carried between statements — a temp or helper table — is unsafe there.

Section 7 was rewritten to remove that whole class of problem rather than to work around it:

- **No helper table, no `DO` block.** Every statement is self-contained, repeating the
  ranked/plan CTE inline. Verbose, but it cannot break on how the editor splits or pools.
- **Moved to the end of the migration.** `lead_events` and `action_items` are created in
  sections 2 and 4, so by section 7 they always exist and the conditional `to_regclass`
  logic disappears entirely.
- **Removed semicolons from inside comments and string literals** (`-- 0 = Sunday; NULL…`,
  `'Received their code; the follow-up…'`). A naive statement splitter cuts on those. It
  cost nothing to remove and eliminates a real footgun.

Re-verified with a **statement-by-statement run on separate connections** — the harshest
execution model, and the one that would have caught the helper-table bug the first time.
58/58 statements pass individually.

**Verified against a real Postgres 16** (scratch instance, schema rebuilt from migrations
001/009 plus an `auth.role()` stub) rather than by inspection:
- 9 seeded rows across 5 addresses → 5 rows, zero duplicates.
- The `booked` row survived, kept its notes *and* the discarded row's note, and inherited the
  earliest `created_at` and a `utm_source` it did not have.
- Mixed-case pairs merged; singletons untouched.
- Migration re-run three times — leads, weights and rituals all stable.
- Partial-run branch exercised: child rows pointing at a doomed lead were repointed, zero
  orphans.

**Lesson for next time:** when adding a unique index to a table that has existed without one,
assume duplicates exist. Reading the column list is not the same as reading the constraints.

## ManyChat is a dead end — and a bigger gap it exposed

**ManyChat cannot export contacts to CSV. Not on Free, not on any paid tier.** The session
prompt assumed "ManyChat CSV upload (Free tier, no API assumed)" and Step 0 said to request
a real export before writing the parser. That step never got satisfied, and this is why —
there is no such export.

ManyChat's help doc lists exactly two ways out: the **Google Sheets integration** (~250
contacts per 100s) and **External Request** (JSON POST to your own server). Both are
paid-tier. "Export contacts to CSV" is still an open feature request on their community
board. ManyChat also re-tiered on **2 March 2026** into Free/Essential/Pro/Business, with
the new Free plan capped at **25 contacts** — which is the plan this account is on. Several
secondary sources claim API access now sits on a ~$200/mo tier; unverified, their help site
is egress-blocked from this environment.

**Decision: parked.** At 25 contacts there is no audience worth building a pipeline for.
The CSV uploader stays — it is a generic alias-detecting merger, not ManyChat-specific, so
any spreadsheet with an email or handle column still works.

Cost of parking it: `ig_handle` stays null (action cards deep-link to the generic IG inbox
rather than a DM thread), Instagram-only contacts never enter the queue, and
`w_manychat_optin` never fires. All minor.

### The real finding: four of seven scoring signals are never written

Checking the ManyChat impact surfaced something larger, and it is a gap in this build rather
than a ManyChat problem. `EVENT_WEIGHT_KEYS` in `lib/leadScoring.ts` rewards seven event
types. Only three are ever inserted by any code path — `subscribed`, `opened`, `clicked`,
all from the MailerLite sync. These four are **never written by anything**:

- `pricing_click` (weight 30 — the highest in the rubric)
- `story_reply` (25)
- `code_delivered` (20)
- `event_attended` (18)

Consequence: three of the five Tier 1 generators are inert. `booking_nudge` needs
`pricing_click`, `story_reply_answer` needs `story_reply`, and the kit-pattern-4
`follow_up` needs `code_delivered`. What still fires is `voice_note` (status `new` with any
score) and the stage-driven `follow_up` (voice note sent 14+ days ago) — both driven by
stage rather than events. The engine works, it is just running on a fraction of its inputs.

**The cheap fix, not yet built:** `pricing_click` is already being collected. The public
site records a `booking_click` conversion in `analytics_events` from every service card,
tarot card, booking grid and the magazine modal, and `leads.session_key` joins a lead to its
analytics session (migration 009). Deriving `lead_events` rows from `analytics_events` over
that join would light up the highest-weighted signal in the rubric with no new integration
and no third-party dependency. That is the highest-value next piece of work on this tool —
worth more than ManyChat ever was.

## What the time-budget guard gets wrong (known)

- **Tier 1 can exceed 45 minutes and the guard allows it.** Read literally — "conversion work
  is never trimmed for filler" — this is correct, but it means a heavy backlog day can serve
  10 conversion actions totalling ~50 min while the banner still cites a 45-minute budget.
  The `timeCapped` flag only fires when tiers 2–4 are cut. If this reads wrong in practice,
  the fix is a separate Tier 1 cap, not a lower budget.
- **`est_minutes` are guesses** (voice note 5, story reply 4, comment 3). They are per-action
  constants in `lib/actionEngine.ts`, not config. If the budget consistently misjudges a real
  day, these should move into `lead_scoring_config` alongside the weights.
- **Rituals longer than 45 minutes can never be served** — they fail the budget check on every
  batch and silently sit in `tier2Remaining` forever. The Sunday batch prep at 20 min is fine;
  something at 50 min would be invisible. Worth a guard.
- The budget is per-batch, not per-day: regenerating gives another 45 minutes. That is
  deliberate (regeneration is opt-in and requires clearing the current batch), but it does
  mean the 45 is a pacing device, not a daily ceiling.

## Not done / next session

1. **Run `supabase/migrations/013_lead_queue_daily_actions.sql`** in the Supabase dashboard. Nothing works until
   then — the UI degrades to built-in default weights and an empty queue.
2. **First MailerLite sync** — verify paging and activity shapes against the real API.
3. **Real ManyChat export** — check the merge report's "columns ignored" list, then extend
   `FIELD_ALIASES`.
4. Confirm the `ritual_calendar` seed against the actual ritual spec.
5. Tier 3 duplicates what `/admin/engagement` already does (daily rotation, done-state in
   `localStorage`). Once Daily Actions is trusted, that tool is a retirement candidate —
   the DB-backed rotation here is strictly better than the localStorage one.

---

## Session: consolidate services into the homepage (2026-10-07)

**Ask:** remove the separate services page; show all services under the Travel Magazine
("Every session." section) for a continuous scroll; keep "services" language; FAQs expandable.

**Files touched:** `app/(public)/page.tsx`, `app/(public)/services/page.tsx` (deleted),
`components/services/ServicesIndex.tsx` (restored + FAQ toggle), `components/services/faqItems.ts` (new),
`components/services/ServicesPageContent.tsx` (deleted), `components/TarotDeck.tsx`, `components/SiteHeader.tsx`,
`components/SiteFooter.tsx`, `components/HomeCTA.tsx`, `app/(public)/about/page.tsx`, `app/sitemap.ts`,
`next.config.mjs` (301s), `lib/services.ts` (comment), `docs/superpowers/specs/2026-10-04-services-terminology-design.md`.
No DB/migration changes.

**Lessons learned**
- "Current main" and the working branch had diverged in opposite directions (branch deleted the grid;
  main had it). Check `git log HEAD ^origin/main` and `origin/main ^HEAD` before assuming what exists.
- Don't overwrite a branch's tree to match main; a normal `git merge origin/main` was clean and kept history.
- Deleting a page deletes its unique content (the FAQ lived only there) — move it, don't lose it.
- Redirect the old URL (`/services`) rather than 404; hash anchors in 301 targets work (browser keeps the fragment).
- Analytics: `services_index` section name/index 6 was already registered in `lib/analytics/constants.ts`, so reuse it.
- Not verified in a browser (no Supabase env in the sandbox): tsc, vitest (56) pass; visually check the anchor scroll and FAQ toggle.

---

## Session: analytics review + test-data cleanup (2026-10-07)

**Done:** read-only analytics review (findings in `docs/superpowers/plans/2026-10-07-conversion-optimisation.md`);
deleted 19 test sessions / 497 events from production `analytics_sessions` / `analytics_events`
(owner-authorised; list in `docs/maintenance/2026-10-07-remove-test-analytics.sql`: all non-bot sessions
started 4–5 Oct Madrid time + 1 session matched to an admin booking). Before: 180 sessions / 3,230 events.
No schema changes; `bookings` and `leads` untouched.

**Lessons learned**
- Analytics is cookieless by design: past own-sessions cannot be traced, only guessed (dev referrers like
  vercel.com/localhost/github.com, bursts of booking clicks, dates when testing).
- `bookings` has no `session_key`; linking bookings to sessions is only possible by timestamp
  (`booking_confirmed` event within ~10 s of `bookings.created_at`). Consider adding session_key to the
  booking flow if attribution matters (needs a migration — owner applies it).
- `booking_confirmed` counts were inflated by payment-flow testing; older July–Aug events remain
  unverified. Treat the confirmed-booking rate as an upper bound.
- Section views on tall sections undercount on mobile (50%-of-section rule) — see plan Task 1.
- Prepare destructive prod SQL as a reviewed file with a preview count, run only on explicit
  go-ahead, and verify the counts match before and after.

---

## Session: analytics Tasks 1 + 6 (2026-10-07)

**Files:** `lib/analytics/visibility.ts` (+test), `lib/analytics/internal.ts` (+test), `lib/analytics/constants.ts`,
`lib/analytics/queue.ts`, `components/analytics/TrackSection.tsx`, `context/AnalyticsContext.tsx`.
No DB changes. 66 tests pass; tsc + lint clean for touched files.

**How to flag your devices:** open the live site once with `?internal=1` on each browser/device
(e.g. `https://<site>/?internal=1`). `?internal=0` undoes it. Per browser *and* per origin (localhost, preview
URLs, Instagram's in-app browser need their own). Private windows / "clear site data" remove it.

**Series break:** from the deploy date, tall sections (tarot) register on mobile. Section-view and dwell
numbers before/after are NOT comparable. Record the deploy date here: ____.
Check after deploy: mobile sessions with a `tarot` section_view should be ≥ sessions with a `tarot_card_flip`
(was 3 vs 29).

**Lessons learned**
- Server-side filtering by referrer would create orphan events (attribution only rides the first batch);
  filter on the client, before anything is sent.
- A 1px tolerance in the visibility check makes "199 of 200 needed" pass — tests must sit clearly
  either side of the bar.
- All analytics events funnel through `enqueue()`; gate opt-outs there, not in each emitter.

---

## Session: conversion Tasks 3 + 4 (2026-10-07)

**Files:** `components/booking/BookAction.tsx`, `components/booking/CalBookButton.tsx`,
`components/services/ServiceRowCard.tsx`, `components/TarotDeck.tsx`, `components/services/ServicesIndex.tsx`,
`components/LeadCaptureInline.tsx` (new), `components/LeadCaptureForm.tsx`, `app/(public)/page.tsx`,
`lib/analytics/constants.ts`, `app/admin/analytics/page.tsx`.
Extra files beyond the plan (owner-approved): `context/AnalyticsContext.tsx` (click listener now forwards
`data-placement`), `types/index.ts` (`lead_inline` in `SectionName`), `app/globals.css` (`.ed-newsletter-light`).
No DB changes; `leads.source` still `website_form`. tsc, 66 tests, lint clean for touched files.

**What changed**
- `booking_click` / `cta_book_card` events now carry `placement` = `tarot` | `grid` (event names unchanged).
  Query: `props->>'placement'` on `analytics_events`. Events before deploy have no placement.
- Lead-in under "Every service.": "Not sure where to start? Draw a card." → `#tarot`
  (click event `cta_services_leadin_tarot`). Owner changed the plan's draft (free option) to the tarot deck.
- Inline newsletter strip right after the tarot (`lead_inline`, index 11). `newsletter_signup` carries
  `placement` = `inline` | `section`. Deploy date: ____ (decision gate for grid position ≈ 4 weeks later).

**Lessons learned**
- The plan assumed `BookingConversionListener` might need to read placement; it doesn't. Booking clicks go
  through the delegated listener in `AnalyticsContext`, which reads `data-*` attributes.
- The homepage order had changed since the plan was written (tarot is now directly after the hero), so
  "after the tarot" sits above the Jung ribbon. Check the live order before placing sections.
- `LeadCaptureForm` is styled for dark backgrounds; a light placement needs a CSS variant, not a new form.
- Form copy fixed (owner-confirmed: a signup gets the newsletter, no code/DM): `LeadCaptureForm` is now EN/ES via
  `useLang`; button "Subscribe"/"Suscribirme", success "You're in! Keep an eye on your inbox for the next letter
  landing." The old "Love & Career Code / check your DMs" text was a leftover from a previous lead magnet.
  API error strings from `/api/leads` stay English (server-side).

---

## Session: admin simplification plan (2026-10-08)

**Done:** plan only — `docs/superpowers/plans/2026-10-08-admin-simplification.md`. No code or DB changes.

**Lessons learned**
- There was no feature-flag system in the repo; the plan adds a tiny typed config (`lib/admin/features.ts`)
  instead of a DB table, so hiding a tool never needs a migration.
- Hide labs routes in their `layout.tsx` with `notFound()`, not just the nav — otherwise the URL still works.
- Group admin by funnel stage (Clients / Content / Website / Insights), not by data type; the dashboard
  never showed unpaid bookings, which is the fastest path to revenue.
- Revision after owner answers: phone-first (bottom tab bar), Engagement promoted not retired.
- Prod read-only check showed the real problem is habit, not navigation: `action_items` generated on only
  3 days in 2 months, 0 ever marked done; `lead_events` = 0 (MailerLite/ManyChat never fed in); 6 bookings,
  all unpaid. Check usage data before redesigning UI — it changed the plan's priority to the Today screen.
- Lead Queue batches only generate when that page is opened, so a buried page = no batches at all.

---

## Session 1: admin flags + grouped nav (2026-10-08)

**Files:** `lib/admin/features.ts` (+test), `components/admin/navConfig.ts` (+test), `components/admin/NavIcons.tsx` (new),
`components/admin/AdminNav.tsx` (rewrite), `components/admin/AdminTabBar.tsx` (new), `app/admin/layout.tsx`,
`app/admin/video-editor/layout.tsx`, `app/admin/photoshop/layout.tsx`,
`docs/maintenance/2026-10-08-remove-test-bookings.sql` (new, NOT run). No DB changes. tsc, 77 tests, lint clean.

**What changed**
- Video Editor + Photoshop hidden: gone from nav and their layouts `notFound()` unless `NEXT_PUBLIC_ADMIN_LABS=1`
  (build-time; set it on a preview deploy to bring them back). When on, they appear under Content.
- Nav is 5 groups (Today / Clients / Content / Website / Insights). Desktop: dropdowns. Mobile: bottom tab bar with a
  bottom sheet for multi-page groups; the old hamburger is gone.
- Test-bookings cleanup SQL prepared for the owner (6 rows, all unpaid, no Stripe session). Cancel the two future ones
  (23 + 28 Oct) in Cal.com first.

**Lessons learned**
- Playwright in the repo is newer than the preinstalled browser; launch with
  `executablePath: /opt/pw-browsers/chromium-1194/chrome-linux/chrome` and run the script from scratchpad.
- Admin pages can't be screenshotted in the sandbox (Supabase auth); render the nav on a throwaway route, then delete it.
- `pkill -f "<pattern>"` inside a Bash call matches the call's own shell and kills it; kill by port instead.
- MailerLite sync has never written anything to prod: 0 leads with `source = mailerlite`, 0 `lead_events`. Before
  blaming free-plan limits, press Sync once and read the error it returns. developers.mailerlite.com is blocked from the
  sandbox, so plan limits couldn't be checked against the official docs.
- Not verified in a real logged-in session: the labs routes' 404 (middleware redirects to login first in the sandbox).
- Owner asked Claude to run the test-bookings cleanup. Preview matched (6/6), but the `DELETE` via Supabase MCP
  `execute_sql` timed out twice at 60 s with nothing deleted (count stayed 6, no stuck query in `pg_stat_activity`).
  Likely the MCP's destructive-statement confirmation can't be answered from a cloud session. Run destructive SQL in
  the Supabase SQL editor instead; always re-count after a timeout before retrying.

---

## Session 2: "Today" home screen (2026-10-08)

**Files:** `app/admin/page.tsx`, `lib/dailyActions.ts` (new `getOrCreateTodayBatch()`), `app/api/admin/actions/route.ts`
(now calls the helper, same response), `components/admin/lead-queue/ActionCard.tsx` (extracted from
`DailyActionsPanel.tsx`, stacks buttons under text on phones), `components/admin/lead-queue/DailyActionsPanel.tsx`,
`components/admin/today/TodayChecklist.tsx` (new), `components/admin/today/GetPaidCard.tsx` (new),
`lib/admin/today.ts` (+test). No DB changes. tsc, 81 tests, lint clean.

**What changed**
- Opening `/admin` now generates today's Daily Actions batch (before: only opening Lead Queue did).
- Home order: Get paid (bookings matching the Bookings "Needs attention" rule) → Today's actions with a progress bar,
  grouped Follow up (tier 1) / Engage (tier 3, links to the reply assistant) / Also today (tiers 2+4) → metrics
  ("Blog views: Coming soon" replaced by Paid bookings, 30 days) → recent leads + grouped quick actions → events.
- Lead Queue cards got the same phone layout fix.

**Deviation from plan**
- No separate Engage card or `lib/engagementRotation.ts`: Lead Queue Tier 3 already picks 3 engagement accounts a day
  in the DB and marking one done updates `engagement_accounts.last_engaged_at`. The home screen reuses that, so
  engagement done-state is already DB-backed there. Task 4 shrinks to: make `/admin/engagement`'s list read the same
  Tier 3 items instead of its own localStorage rotation.
- "Get paid" uses the existing `needsAttention()` rule (pending, unmatched payment, paid-but-cancelled), not
  "unpaid + accepted". Accepted-but-unpaid bookings don't show; that matches the Bookings page.

**Lessons learned**
- Check what an existing engine already stores before building a parallel feature — Tier 3 made a whole card redundant.
- Stale `.next/types` from a deleted preview route breaks `tsc`; `rm -rf .next/types` after removing throwaway pages.
- Card layouts with `flex-wrap` + `flex-1 min-w-0` text squeeze the text instead of wrapping the buttons on phones;
  use `flex-col sm:flex-row`.
- Owner reported the test-bookings cleanup as done, but prod still had 6 bookings at session start. Re-count after any
  manual prod change.

---

## Session 3: Engagement page on the shared daily list (2026-10-08)

**Files:** `app/admin/engagement/page.tsx`, `components/admin/EngagementClient.tsx`, `lib/admin/today.ts`
(+ `engagementTasks()` and tests). No DB changes. tsc, 83 tests, lint clean.

**What changed**
- `/admin/engagement` "Today's engagement list" is now the Daily Actions Tier 3 items (same records as the home
  screen's Engage section), joined to `engagement_accounts` for followers/niche. Done/Skip go through
  `PATCH /api/admin/actions/[id]`, which stamps `last_engaged_at` — the field the rotation ranks on.
- Removed: the day-of-year rotation, the localStorage done-state and the "Refresh list" button. Old localStorage
  keys in Gabs's browser are now unused and harmless.
- Opening the page generates today's batch if it doesn't exist yet (same helper as the home screen).
- Reply assistant (right column) unchanged.

**Behaviour changes to tell Gabs**
- Engagement accounts per day: raised from 3 to 5 at owner request (`MAX_ENGAGEMENT_PER_DAY` in `lib/actionEngine.ts`);
  takes effect from the next generated batch. Still competes with follow-ups for the 45-minute budget (5 × 3 min = 15 min). With 10 active accounts and yesterday's
  held back a day, the list alternates between two sets of 5.
- "Done" can't be undone (the actions API only accepts done/skipped), same as Lead Queue.
- If follow-ups fill the 45-minute budget, there may be no engagement items that day; the page says so.

**Lessons learned**
- When replacing a component's data source, grep the whole file for the old variable — a stats bar at the bottom
  still used `todaysAccounts` and only `tsc` caught it.

# The Lab Draw (card draw, free Lab profile, transit tracker) + admin lockdown

**Session date:** 2026-10-24
**Status:** Built on branch `feat/lab-draw` (not pushed, not merged). Typecheck, lint (0 errors), Vitest and `next build` clean. **Nothing has been run against real infrastructure:** SQL 015, 015b and 016 have **not been run**, the Supabase Auth settings, MailerLite group and env vars are not set, and no magic-link flow has been exercised end to end.

The work is two things in one branch. First an **admin lockdown** (Task 0), because magic links make every signed-in user a public user and until now "signed in" meant "admin". Then the **Lab Draw** itself: a public `/lab` page (pick a card, enter birth data, get a three-layer reading), an email gate that creates a free Lab profile by magic link, `/lab/profile` with a transit tracker, delete, and a monthly cron that refreshes each profile's next transit into MailerLite.

## Run before deploy (in this order)

**Deploy order matters.** 015 and the code must go out together. The admin code **fails closed**: `requireAdminApi`, the middleware and the admin layout all ask `public.is_admin()`, and an RPC error counts as "not admin". If the new code is live before 015 has run, every admin, including you, is locked out of `/admin`. If 015 runs and the old code is live, nothing breaks (the old code only checks that a user exists).

1. **SQL, by hand in the Supabase SQL editor. None of these has been run yet.**
   - `supabase/migrations/015_admin_lockdown.sql`. Creates `admin_users` and `public.is_admin()` and moves every admin RLS policy onto it. **It seeds every existing `auth.users` row as an admin**, because today every signed-in user is effectively one. Review the list in `admin_users` straight after running it and delete anyone who should not be there, **before** opening sign-ups.
   - `supabase/migrations/015b_admin_lockdown_storage.sql`. The `service-images` storage policies, split out because policy changes on `storage.objects` can fail with "must be owner of table objects" and would otherwise roll back all of 015. If it hits the ownership error, recreate the three policies in Dashboard > Storage > Policies (bucket `service-images`, role `authenticated`, conditions are in the file header).
   - `supabase/migrations/016_lab_profiles.sql`. `lab_profiles`, `lab_geocode_cache`, `lab_take_slot()` RPC and their RLS. Depends on 015 (`is_admin()` in the admin-read policy).
2. **Supabase Auth settings** (Dashboard > Authentication): email sign-ups **on**, magic link (email OTP) enabled, and `https://<site>/auth/callback` added to the redirect URL allowlist (plus the localhost and Vercel preview URLs you want to test on). Confirm the email template contains the magic link.
3. **MailerLite:** create a group called **"Lab Profiles"** and five custom fields: `lab_card`, `sun_sign`, `moon_sign`, `next_transit`, `transit_peak_date`. Copy the group id for the env var below.
4. **Env vars**, in Vercel (Production and Preview) **and** `.env.local`:
   - `MAILERLITE_LAB_GROUP_ID` (the Lab Profiles group id)
   - `NOMINATIM_USER_AGENT` (e.g. `AstropsycheLab/1.0 (contact@...)`; Nominatim's policy needs an identifying agent with a contact)
   - `NEXT_PUBLIC_SITE_URL` (the magic-link redirect falls back to the request's Host header if unset, which is not safe to rely on)
   - `CRON_SECRET` (Vercel sends it as a Bearer token to the cron; the route returns 500 if it is missing)
   - `SUPABASE_SERVICE_ROLE_KEY` (already used elsewhere; `.env.local` did not have it, which is why the local `/lab` compute step returned 502)
   Each one degrades with a logged, clear error when missing rather than crashing a page.
5. Deploy. `vercel.json` registers the cron `/api/cron/lab-transits` at `0 6 1 * *` (06:00 UTC on the 1st).
6. Smoke test the list under "QA checklist" that is marked blocked.

## Files created and changed

**Admin lockdown (Task 0)**
- New: `supabase/migrations/015_admin_lockdown.sql`, `015b_admin_lockdown_storage.sql`, `lib/auth/admin.ts` (+ test).
- Changed: `lib/supabase/middleware.ts`, `app/admin/layout.tsx`, every `app/api/admin/**` route (now `requireAdminApi()`), plus five previously unauthenticated admin-tool routes now admin-only: `app/api/inspiration`, `repurpose`, `suggest-reply`, `transit-draft`, `transit-horoscope`.
- Deliberately left public: `POST /api/analytics` (ingestion only).

**Astro engine (Task 1)**: `lib/astro/{types,time,positions,signs,houses,aspects,chart,transits,index}.ts` and `lib/astro/__tests__/*`; `types/tz-lookup.d.ts`. Unknown birth time means no rising and no houses; a body whose sign changes during the birth day is "X or Y".

**Copy (Task 2)**: `content/lab/{cards,signs,themes,placements,reading,transits,ui,privacy}.ts` and a content test. All interpretive copy lives here. Every file starts `// DRAFT — Gabs to rewrite in her voice`.

**Lab libs and routes (Tasks 3, 4)**: `lib/lab/{types,validate,deck,reading,profileView,storedChart,geocode,mailerlite,events,rateLimit,routeHelpers,cronAuth,nextTransit}.ts` + `lib/lab/__tests__/*`; `supabase/migrations/016_lab_profiles.sql`; `app/api/lab/{compute,gate,birth-time,delete,event}/route.ts`; `app/auth/callback/route.ts`.

**UI (Tasks 5, 6)**: `app/(public)/lab/page.tsx`, `app/(public)/lab/profile/page.tsx`, `components/lab/*` (LabDraw, LabDeck, CardFace, BirthForm, Reading, Gate, LabNote, AddBirthTime, BookingCta, DeleteProfile, LabTeaser, TransitTracker, motifs, classes, css module), homepage teaser in `app/(public)/page.tsx` (later `TrackSection` indexes renumbered by one).

**Transits and cron (Task 7)**: `lib/astro/transits.ts`, `lib/lab/nextTransit.ts`, `components/lab/TransitTracker.tsx`, `app/api/cron/lab-transits/route.ts`, `vercel.json`.

**Task 8 (this entry)**: `app/(public)/privacy/page.tsx` (new `#lab` section rendering `LAB_PRIVACY_SECTION`, English only), `lib/analytics/constants.ts` + `app/admin/analytics/page.tsx` (`lab_teaser` section and label), `lib/lab/geocode.ts` (admin-client failure is a cache failure), `components/lab/LabDraw.tsx` (sent-state Sun tile uses `sun[0]`), `lib/astro/transits.ts` (800-day lookback), `lib/lab/nextTransit.ts`, `lib/lab/mailerlite.ts`, `components/lab/TransitTracker.tsx`, `content/lab/ui.ts`, gate / birth-time / cron routes.

**Protected files check.** `git diff main --stat -- components/TarotDeck.tsx components/booking lib/booking.ts lib/payments` prints nothing (empty, exit 0). The paid service deck, booking components, `lib/booking.ts` and `lib/payments` are untouched.

## Dependencies (licences read from `node_modules/*/package.json`)

| package | version | licence | use |
|---|---|---|---|
| astronomy-engine | 2.1.19 | MIT | planetary positions |
| luxon | 3.7.2 | MIT | timezone-correct birth time to UTC |
| tz-lookup | 6.1.25 | CC0-1.0 | coordinates to IANA zone |
| @types/luxon (dev) | 3.7.6 | MIT | types |

No GPL or AGPL. No Swiss Ephemeris, `pyswisseph` or `kerykeion`. Geocoding is Nominatim (OpenStreetMap data, ODbL: attribution is on the open items list), cached in `lab_geocode_cache`.

## Rulings taken (from the build ledger)

- **Admin lockdown first.** `admin_users` + `is_admin()`, used in every admin RLS policy and in app code. SQL is numbered files in `supabase/migrations/` that Lewis runs by hand; nothing was run through any tool.
- **015 seed is safe to re-run**, and the storage policies were split into **015b** so an ownership error cannot roll back the lockdown.
- **`lab_profiles` writes are service-role only.** The spec's own-update policy is kept (with `deleted_at IS NULL`), but UPDATE is revoked from `anon` and `authenticated` with no column grants. Every write goes through gate, birth-time, delete or the callback link. Cost: a future client-side update needs a column GRANT.
- **Gate never overwrites a claimed profile.** Only rows with `user_id IS NULL` are updated; for a claimed row it skips field writes and MailerLite, still sends the magic link and returns `{ok:true}` (no email-existence leak). Cost: a verified user who re-draws on `/lab` keeps their original profile.
- Unique-violation race on first insert reuses the winning row; callback `type` is allowlisted.
- Lead events logging no longer includes `error.message` (Postgres unique-violation text embeds the email).
- `StoredChart` type lives in `lib/lab/types.ts` (Task 3), not Task 4. `lib/astro/transits.ts` was built in Task 7, not Phase 1. `supabase/sql/lab_profiles.sql` from the spec became migrations 015/016. `lib/lab/events.ts` was created because the spec's "lead_events helper" did not exist.
- Homepage teaser renumbers later `TrackSection` indexes rather than using a fractional index.
- Pre-email events go through the existing `track()` into `analytics_events`; post-email events are written server-side to `lead_events` against a `leads` row with `source = 'lab'`.
- Meta Pixel `Lead` fires on gate success only when `marketingAllowed` is true.
- Task 8 folded in: geocode treats admin-client construction failure as a cache failure; the seven transit follow-ups; the `lab_teaser` analytics section; the Sun tile fix.
- **Tooling:** the main checkout sits in an iCloud folder with evicted `node_modules` and `.git`, so remaining tasks ran in a local worktree (see Lessons).

## Transit follow-ups (done this session)

- Scan lookback widened to 800 days (after-`to` margin stays 400), so chained Pluto/Neptune/Uranus seasons keep their early passes as `from` advances. The new test fails at 400 and passes at 800.
- `nextTransitFields` prefers the first season whose peak is on or after now, falling back to the first season.
- Tracker says "Peaked {date}" for a past peak, and the duplicated headline is gone (the LabNote title is the one heading).
- Gate and birth-time wrap the transit computation in try/catch: a transit failure gives null fields and never blocks signup or a time change.
- Birth-time recomputes and stores `next_transit` / `transit_peak_date` and syncs them to MailerLite.
- Cron selects the stored transit fields and skips both the DB write and the MailerLite call when unchanged.
- A profile with no season sends `""` for both MailerLite transit fields. **MailerLite's treatment of `""` on a custom field is unverified**; check on the first cron run that old values really clear.

## QA checklist

| Item | Result |
|---|---|
| `npx tsc --noEmit` | pass |
| `npm run lint` | pass (0 errors, pre-existing warnings only) |
| `npx vitest run` | pass (27 files, 179 passed, 1 skipped) |
| `npm run build` | pass; `/lab` and `/lab/profile` dynamic, `/privacy` static |
| No `console.*` logs a body, email, date, place, coordinates or positions in the branch's new code | pass (grep audit: only error names, status/error codes, counts; thrown messages are fixed strings plus a code) |
| Protected files diff against main is empty | pass (output above) |
| Privacy `#lab` section renders | pass at build; not eyeballed in a browser by me |
| `/lab` at 375px: no horizontal scroll, 3 cards in a row, flip, "The Sun. Hold that thought.", birth step reveal, date focus | pass, controller browser check recorded in the ledger (sw = cw = 375) |
| Birth compute at 375px | partial: returned 502 locally because `.env.local` lacks `SUPABASE_SERVICE_ROLE_KEY` and `NOMINATIM_USER_AGENT`; UI showed the inline "couldn't look up that place" message correctly. The geocode fix in this entry removes the dependence on the service-role key for the cache |
| Full reading path (card, birth, reading, gate) | blocked: needs SQL and env |
| Full magic-link flow (email, callback, profile) | blocked: needs SQL and env |
| Delete profile | blocked: needs SQL and env |
| `?src` landing in `lead_events` | blocked: needs SQL and env |
| Profile page, transit tracker with real data, cron | blocked: needs SQL and env |
| Lighthouse | blocked: needs SQL and env |
| Admin still works after 015 | blocked: needs SQL (015 not run) |

## Deferred minor items worth tracking

**Admin / SQL**: RLS policies call `is_admin()` bare instead of the `(select public.is_admin())` initPlan form; no test for the middleware admin branching; import order in five non-admin routes.

**Astro engine**: ambiguity test only uses the UTC zone (add a Pacific/Auckland case); the `time.test.ts` try/catch assertion passes silently if nothing throws; a DST spring-forward gap is silently shifted by Luxon, not flagged; `houses.ts` polar ASC flip lacks an intent comment.

**Copy**: Neptune test line grammar ("dissolving boundaries comes up") and "points at" is a little oracle-ish in `content/lab/transits.ts`; `KEYWORDS` are bare declaratives and should be framed "Planet in Sign is read as..."; "what the sky is doing to your chart" in `ui.ts` is causal-ish (verbatim from the prototype); the causal-language regex test is narrow; `API.consentInvalid` is unused.

**Reading / validation**: `composeReading` passes `chart.rising` without a `hasTime` guard; the ambiguous-body keyword uses `signs[0]` while the label says "X or Y"; the validate "today" bound uses the UTC date.

**Gate / API**: the site-URL fallback trusts the Host header (set `NEXT_PUBLIC_SITE_URL`); the unclaimed-row update filters by id only (add `.is("user_id", null)` to close the claim race); the claimed path is faster (skips MailerLite), a weak email-enumeration timing channel; the unclaimed test asserts only `updates.length > 0`; no tests for the insert or 23505 paths. The rate limiter is in-memory per instance.

**UI**: Gate `defaultTime` goes stale on birth-form resubmit; the general error `<p role="alert">` is not linked with `aria-describedby`; `<div>` inside `<button>` in LabDeck; a `requestAnimationFrame` is not cancelled on unmount; an empty AddBirthTime alert `<p>` may add a stray gap (visual check); the profile page lookup error is an unhandled 500 (no error boundary).

**Transits**: Pluto/Neptune 300-day chaining merges consecutive annual cycles into ~590 to 690-day seasons (follows the brief); the tie-break sort is untested; birth-time updates the transit fields but not `sun_sign` / `moon_sign` in MailerLite (a newly known time can resolve an ambiguous Moon).

## Open product question

**Should Moon transits be nulled when the birth time is unknown?** No-time charts use the local-noon Moon for transits, but the Moon's uncertainty over a day is about 13 degrees (about plus or minus 6.5), far larger than the 1 degree orb, so a Moon transit date for a no-time profile is close to arbitrary. Option: set `Moon: null` in `natalPointsFromStoredChart` when `hasTime` is false (the same treatment as Rising). Needs a call from Lewis and Gabs.

## Open items

- **Gabs's voice pass** on everything in `content/lab/*.ts`.
- **Legal review of the privacy text** (`content/lab/privacy.ts`, now live at `/privacy#lab`). Known gaps, deliberately not fixed here: no contact address in the Lab section, no stated lawful basis, no email service provider (MailerLite) named as a processor, vague retention ("may remove it"). Also confirm Nominatim and Supabase as processors and the consent wording / `CONSENT_TEXT_VERSION`.
- **Cookie banner:** it exists (`context/ConsentContext.tsx`); the Pixel `Lead` fires only with marketing consent.
- **Monthly Lab note email in MailerLite**: the cron only refreshes fields; the automation / campaign that uses `next_transit` still has to be written.
- **Spanish version** of `/lab` (English only for now).
- **OG image**: `/og/lab.png` does not exist yet (TODO in `app/(public)/lab/page.tsx`).
- **Persistent rate-limit store**: the gate limiter is per-instance memory.
- **Replace `GABS_NATAL`** in `lib/transits/natal-chart.ts` with the real engine (`lib/astro` now exists).
- Credit OpenStreetMap / Nominatim data (ODbL) somewhere visible.
- After merge: re-attach the main checkout to `feat/lab-draw` or main (it was left detached; see Lessons).

## Lessons learned

- **The main checkout is in an iCloud folder and its `node_modules` and `.git` files get evicted ("dataless").** tsc, vitest, eslint, next build and even git then hang for minutes (one `.git/refs/stash` read blocked about 20 minutes), with ECANCELED errors. Hydrating by `cat`-ing files helped a little (about one file per 45 seconds) and was not worth it. **Workaround that worked:** a local git worktree outside iCloud (`/private/tmp/.../scratchpad/verify-wt`, `npm ci` there, branch `feat/lab-draw` checked out there) for all tooling and commits, leaving the main checkout detached at the same commit. Better long-term fix: mark the repo folder "Keep Downloaded", or move the repo out of iCloud.
- When adding a rule that touches every signed-in user (here: magic links), audit what "signed in" already grants. Here it silently meant admin on three layers (middleware, layout, RLS).
- Raw SQL that runs as one transaction: put anything that can fail on ownership (storage policies) in its own file.
- Adding a unique index to an existing table: assume duplicates (same lesson as migration 013).
- Error logging: Postgres and library messages can embed the offending value (an email in a unique-violation). Log codes and names, build messages yourself.
- A regression test is only worth keeping if it fails without the fix; the first draft of the lookback test passed at both 400 and 800 days. Check by reverting the fix.
- A mock of a module a route imports will silently drop any new export the route starts using; the gate test needed `importOriginal` after the MailerLite helper was added.

### Final review additions (2026-10-24)

- **Supabase email templates:** set "Magic Link" and "Confirm signup" to `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email&next=/lab/profile`. PKCE `?code=` links fail when opened in another browser (Instagram in-app, then Mail). Smoke-test cross-device.
- **SMTP:** configure custom SMTP and raise the Auth email rate limit before launch (default SMTP allows only a handful per hour).
- **Merge = launch:** hold the production deploy until 015/015b/016 have run, or the /lab gate returns 500 and /lab/profile errors.
- **015b is a go/no-go line:** confirm the storage policies applied before enabling sign-ups.
- **After 015, run:** `select tablename, policyname, roles, qual from pg_policies where qual ilike '%authenticated%' or 'authenticated' = any(roles);` Only 015b's storage policies (which also require is_admin()) should remain.
- **Open item:** the cron restarts from the lowest id each month; add `transits_refreshed_at` ordering or a cursor before about 400 profiles.
- **Open item:** `trackLead` sends content_name "newsletter_signup" for Lab leads.
- **Open item (legal):** single vs double opt-in, given anyone can submit any address.
- **Product question (unchanged):** null Moon transits when birth time is unknown.
- **Delete now scrubs:** the soft-delete also tombstones email (`deleted+<id>@invalid`) and every NOT NULL birth column; MailerLite is forgotten first. Lead/event history and the auth account are kept, and the delete and privacy copy say so.
- **MailerLite signs:** `sun_sign` and `moon_sign` send "X or Y" when ambiguous (gate), and the birth-time route syncs the settled signs.

### Merge with main (2026-10-24)

- Merged `origin/main` (admin simplification, Today home, homepage services fold-in, `lead_inline` section) into `feat/lab-draw`. Conflicts: `app/api/admin/actions/route.ts` (kept main's `getOrCreateTodayBatch` behind `requireAdminApi`) and this file (both sides kept, in date order).
- **Supersedes the teaser renumbering noted above:** main appends new sections with the next unused index (`lead_inline` = 11) so historical section indexes stay comparable. `lab_teaser` now uses index 12 and every other section keeps main's index. `SECTION_ORDER` still lists it after `services_index` (scroll order).
- No new migrations or `authenticated` policies came in from main, so 015/015b still cover every admin policy.

### Migrations applied, rollback, birth-place matching (2026-10-25)

- **015, 015b, 016 and 017 were applied to the production project "Astro lab" (`nekpalyvjeaskdchrgih`) via the Supabase MCP before the PR merged.** Closing or reverting the PR does not undo them. `admin_users` holds `astropsychelabadmi@gmail.com` and `lonsdale744@gmail.com`.
- **Rollback SQL:** `docs/maintenance/2026-10-25-lab-draw-rollback.sql`. Every statement is commented out on purpose. Keeping 015/015b is recommended even if the Lab is cancelled. Do not revert 015 while any non-admin auth user exists: reverting restores "any signed-in user is an admin", and every Lab sign-up would inherit it. Note that the in-app delete keeps the auth account.
- **017** adds `lab_geocode_cache.candidates` (jsonb). Without it, place lookups still work but are not cached.
- **Birth-place matching:** ambiguous names (Santiago, Córdoba, Valencia) now return up to five candidates for the visitor to pick; the chosen place is sent back to the gate so the saved profile matches the reading. Spanish names resolve through Nominatim (`Accept-Language: es,en`). Needs `NOMINATIM_USER_AGENT`.

### Profile redesign: the card as a lens, built to convert (2026-10-25)

- **Goal:** the free profile explains the Lab and turns profile creators into paying clients. Every section opens with its Lab layer (card, chart, test) and closes with the question a session would take further.
- **Deliberate departure from the spec's Phase 5/6 layout** (six placement notes; next transit plus four more). The page now shows the card and its theme; Sun, Moon and Rising read through that theme (`content/lab/lens.ts`); the theme's three-layer experiment; the next two transit seasons as a minimal timeline; a ladder of offers; and the full chart collapsed. Venus, Saturn and North Node notes are off the page (content kept).
- **Offers:** Astro Psyche Blend (primary), Cosmic Quick Hit and Stellar Insights, read live from `services` by slug (`content/lab/offers.ts`, `lib/lab/offers.ts`). If `services` can't be read, one generic booking link shows. Membership is a "coming soon" line with no button until it exists.
- **Measuring conversion:** `lab_booking_clicked` lead events now carry `service` and `placement` (`chart`, `transits` or `offers`).
- **Copy:** all new lines are drafts for Gabs (lens lines, season names, offer pitches, layer lines).
- **Dev gotcha:** two `next dev` servers in the same folder share `.next` and serve 404s. Run one at a time.

### Gabs's voice pass + reading signal (2026-11-06)

**Files touched:** `content/lab/{cards,signs,reading,lens,ui,bigThree}.ts`, `lib/lab/{reading,profileView,validate,rateLimit,signal}.ts`, `components/lab/{LabDraw,ReadingFeedback}.tsx`, `app/(public)/lab/profile/ProfileContent.tsx`, `app/api/lab/feedback/route.ts` (new), `app/api/lab/gate/route.ts`, `app/admin/lab-signal/page.tsx` (new), `components/admin/navConfig.ts`, `supabase/migrations/018_lab_reading_feedback.sql` (new), `docs/maintenance/2026-11-06-lab-feedback-rollback.sql` (new), plus tests.

- **Gabs's final copy is in:** the 22 card `now` lines, the 12 Sun `baseline` and 12 Moon `settle` lines, the instant-reading templates (headline "{card} meets your {sun} Sun", tradition paragraph, mirror/agree/tension, single/ambiguous Moon, cusp note) and labels ("The astrological lens", "The psychological lens", "Put it into practice", "A Lab note"). Those files now start `// GABS VOICE (2026-11):`; the content test accepts that header or the DRAFT ones.
- **Big Three per card (option A, 66 lines + 22 reflections):** `content/lab/bigThree.ts`. The Star entry follows Gabs's example; the other 21 are Claude drafts marked `// DRAFT — Gabs to edit`. The profile now shows the card's intro above Sun/Moon/Rising and "The Lab's reflection" before the booking CTA. `LENS[theme].question` and `LENS[theme].Sun/Moon/Rising` are no longer rendered (only `chartQuestion` is); delete them once Gabs signs off on bigThree.
- **Copy gotcha for Gabs:** in the mirror case the tradition paragraph and the mirror sentence both say "in the Golden Dawn tradition". This is her wording verbatim; worth a second look.
- **Reading signal:** a thumbs up/down at the end of the instant reading (`ReadingFeedback`) posts to `/api/lab/feedback`. That route is anonymous and keyed by a client `drawId` (new for every computed reading), with an upsert so the vote can be changed. It also fires `track("interaction","lab_reading_rated")`. The gate sends `drawId` and links the vote (`lab_profile_id`, only if null; a failure never blocks signup). The admin page `/admin/lab-signal` (Insights → Lab signal) ranks by card, card × relation and card × Sun sign. Score: 👎 −1, 👍 +1, signed up +2, clicked book +3, booked +5 (weights live in the view).
- **Booking link = email match:** `bookings.attendee_email` against the lab profile's email, counting only bookings created after the profile and not cancelled. People who book with another address are missed (follow-up: pass the profile id in Cal.com metadata).
- **018 is NOT applied anywhere.** Run it by hand in the SQL editor after review. Until then, votes 500 silently on the client (the UI shows "couldn't save"), the gate logs "feedback link failed" and still works, and the admin page shows "Has migration 018 been run?".

**Lessons learned**
- Supabase grants table rights to anon/authenticated through *default privileges*, so a migration that only REVOKEs can still look fine in production while being wrong on a fresh DB. State the grants you mean explicitly (018 does `GRANT SELECT ... TO authenticated` + RLS `is_admin()`). Caught by testing 018 on a throwaway local Postgres 16 with a stub schema (roles, `auth.uid()`, `is_admin()`): no production touch needed.
- Views in `public` are exposed by PostgREST and run as their owner by default (bypassing RLS). Use `WITH (security_invoker = true)` and revoke from anon.
- Sign placeholders after "a" break for vowel signs ("a Aries Moon"). This was already live in `lens.ts` `chartQuestion`. `lensText()` now rewrites "a Aries/Aquarius" to "an"; new templates use "your {sign}".
- The admin layout renders `children` for non-admins (that's how the login page works), so admin pages must not assume the layout guards them. Rely on RLS, and check `getAdminUser` in the page too.
- E2E without a `.env`: start `next dev` with dummy `NEXT_PUBLIC_SUPABASE_*` values, and in Playwright add a `geo` to `/api/lab/compute` (the real route then computes the chart with no geocoding) and stub the DB-backed routes. The gate drawId test was checked to fail with the link disabled.

### Face-up RWS cards dealt in an arch (2026-11-06)

**Files touched:** `public/lab/cards/*.webp` + `SOURCES.md` (new), `content/lab/cards.ts` (`image`, `cardImageSrc`), `content/lab/ui.ts` (`DRAW`), `components/lab/{LabDeck,CardFace,LabDraw,Reading,ReadingFeedback}.tsx`, `components/lab/lab.module.css`, `app/(public)/lab/profile/ProfileContent.tsx`, `lib/lab/validate.ts`, `app/api/lab/feedback/route.ts`, `supabase/migrations/018_lab_reading_feedback.sql`, and tests.

- **Why:** the draw said "projective choice", but people picked from 3 face-down backs, so the pick was random. Now 6 face-up cards are dealt from the 22 into an arch, with "Deal six more". On a phone the arch is compact; tapping it spreads the six into an even 3 × 2 grid, and a tap then chooses. All positions are CSS-variable transforms (`--x/--y/--col/--row`), so the arch-to-grid move animates. Under reduced motion there is no deal animation and no transitions.
- **Images:** the original 1909 Pamela Colman Smith "Roses & Lilies" scans from Wikimedia Commons (public domain: published before 1929, artist died 1951), saved at 240 and 480 px wide as WebP (about 670 KB for all 240s). They are used on the draw, beside the reading headline and in the profile hero. If an image fails, the old numeral/motif face shows. The sources are in `public/lab/cards/SOURCES.md`. The 5 `public/images/The_*.JPG` files on the services page are a separate set; they were not checked and look like modern recolourings.
- **Signal:** `lab_card_drawn` and the feedback vote now carry `shown` (all six dealt), so "chosen when shown" rates are possible later. 018 gained a `shown text[]` column (added at the end of the `lab_reading_signal` view) and is still unapplied.
- **Network:** `commons.wikimedia.org` and `upload.wikimedia.org` were added to this personal environment's allowlist (user approved).
- **Copy for Gabs:** `DRAW.intro`, `spreadHint` and `credit` are drafts.
- **Heads-up:** several RWS cards show nudity (The Star, The Lovers, The Devil, The World). This is traditional art, but Meta ad review can flag landing pages, so check before sending paid traffic to `/lab`.

**Lessons learned**
- The Commons API returned 429 to the shared proxy IP even on the first call. `upload.wikimedia.org` serves originals at a fixed path, `/{md5[0]}/{md5[0:2]}/{filename}`, so the files can be fetched directly and slowly, without the API.
- `CREATE OR REPLACE VIEW` can only append columns. Adding one in the middle breaks re-running a migration that was already applied. Put new columns last, and test the new file over the old version (`git show HEAD:file`) on scratch Postgres.
- A CSS-module `width: 100%` and a Tailwind `w-[72px]` on the same element have equal specificity, so whichever loads last wins. Here it collapsed the reading headline to zero width, and Playwright reported it as "hidden". Put size utilities on a wrapper.

### Mobile first view: cards above the fold, slim cookie bar (2026-11-06)

**Files touched:** `components/CookieConsentBanner.tsx`, `components/lab/LabDraw.tsx`.

- On phones the cookie banner was about 220px tall and covered the arch on first load. It is now a slim bar on phones (short copy, "Details" link, two equal buttons in one row, about 127px); desktop is unchanged. Reject is still a one-click option the same size as Accept (GDPR).
- On phones the draw section shows the cards directly under the step title, with the intro after them (CSS `order`, so desktop and source order are unchanged).
- Measured on first load: at 390×844 the cards are at 452–610 and the bar starts at 717, so the cards are fully visible. At 375×667 (iPhone SE) the bar still covers the bottom ~70px of the arch until the visitor answers it or scrolls.
- The banner still shows on first visit on purpose. Deferring it would protect the first view, but visitors who leave before answering would never fire a Pixel PageView. The law requires no marketing cookies before consent and an equally easy reject; it does not require the banner to block content.

### Persona check: can P1–P4 follow the Lab experiment? (2026-11-07)

**Files touched:** `SESSION_NOTES_astro_psyche_lab.md` only. Research session; no code or SQL changed.

**Question:** how to make sure every persona in the Acquisition Bible (P1 Therapy-Literate Seeker, P2 Love-Pattern Looper, P3 Crossroads Planner, P4 Gift-Giver) can follow the Lab concept. Sources: the Bible and Ad Bank docs, plus the Lab code. The Acquisition Journey Map doc could not be read from this session (Claude Docs `access` refusal), so the DM route was not audited.

**Findings**
- The experiment's three beats go by three sets of names. Ad Bank: "Astrology says / Psychology studies / Test it this week". Instant-reading Lab note: "The astrological lens / The psychological lens / Put it into practice" (`content/lab/reading.ts` `LAYER_LABELS`, Gabs-voice final). Profile: "The card / The chart / The test" (`content/lab/ui.ts` `PROFILE_FLOW.layers`). The Ad Bank says its ads mirror the site's Lab note. They don't.
- "Hypothesis" never appears on `/lab`. "Test" appears only on the profile, after the email gate. The words the ads lead with are gone by the time the visitor reaches the page.
- `LAB_META.description` still says "three face-down" cards, but the deck deals six face-up (`components/lab/LabDeck.tsx` `HAND_SIZE = 6`). The same stale comment is in `components/lab/LabDraw.tsx`. Ad 2's hook ("Left, middle or right", "30 seconds") is out of date too, and the hero says "A two-minute experiment".
- There is no result step. The test ends with "Bring what you notice to a session". The monthly Lab note email, which could ask "what did you notice?", was still unwritten in the Lab Draw notes above.
- `/lab` and the homepage `LabTeaser` are English only (no `LangText`). Spanish-speaking P2 and P4 only ever see "LAB" as a DM keyword.
- The profile's offer ladder has no 2027 Map or Travel Magazine (`content/lab/offers.ts`), so a P3 who comes in through the Lab is offered the Blend.
- `parseLabSrc` only accepts `manychat | bio | ad | lora` (`lib/lab/validate.ts`). `lab_profiles.src` is unconstrained `text`, so adding a `gift` source is a code-only change with no SQL.
- Each analytics session already stores `utm_content` and `lang` (`analytics_sessions`, joined to `analytics_events` on `session_key`). A per-ad, per-language Lab step funnel needs a read-only query, not new tracking.

**Recommendation given:** pick one spine sentence and one set of beat names, in EN and ES, and check every ad, DM script and page label against it. Before creative locks on 11 Nov, run an "explain it back" test with two people per persona. Add a per-ad drop-off row to the Sunday scorecard. Don't build a Spanish Lab or a result logger before 7 Jan: the Bible parks both. Put the result beat in the first MailerLite email and in the voice note instead.

**Lessons learned**
- Audit a funnel's concept across artefacts, not inside one. The ad copy lives in Claude Docs and the page copy lives in the repo, so each one reads as consistent on its own. The mismatch only shows when you read them side by side.
- Before calling a concept broken, check where its key words first appear in the user's path. A grep for "hypothes" and "test" across `components/lab` and `content/lab` showed the gap in one step.
- Some companion docs can't be opened from a cloud session. Ask for them to be shared, or start the chat from the doc's own page, before auditing the route they describe.

### Lab flow simplification review, by persona (2026-11-08)

**Files touched:** `SESSION_NOTES_astro_psyche_lab.md` only. This was a review session, so no code changed.

**Trigger:** early testers said the Lab flow feels complicated. The feedback didn't say which step, so the review worked from the code.

**What a visitor faces before the email gate:** a hero with a three-sentence abstract lede, then six face-up cards (two taps on a phone), "Deal six more", and an intro explaining "projective choice". Next come three birth fields (date, place, optional time), sometimes followed by a pick between places with the same name. The reading itself has a headline, three chips, the card line, a Golden Dawn paragraph, a Moon paragraph, a three-row Lab note, a stance line and a thumbs vote. The gate has an eyebrow, a title, a lede, three tiles, an email field, the birth time a second time, and consent. After the gate, the profile shows up to five booking buttons.

**Main findings**
- Birth time is asked twice: in `BirthForm` and again in `Gate`.
- "Projective choice" is explained twice (`DRAW.intro`, `PROFILE_FLOW.cardLine`). The Lab stance appears three times: `STANCE` in the footer, `STANCE_LINE` under the reading, and `STANCE` on the profile.
- The pre-gate reading is about five text blocks before the Lab note, and the Lab note is the part that carries the experiment.
- The hero lede never says what the visitor gets, how long it takes, or that it's free.

**Recommendations given:** pre-launch, copy-only changes. A concrete hero promise. Ask for birth time once, at the gate. Trim the reading to headline + card line + Lab note, and move the Golden Dawn and Moon paragraphs to the profile. Cut the gate down to email + consent. Show the stance once. One booking button before the offer ladder. Before cutting anything, ask testers which step lost them, and read the drop-off in the `lab_*` events.

**Lessons learned**
- Count every decision and field per screen before you redesign. In this flow, a lot of the complexity is repetition (the same question or explanation shown twice), not depth.
- Testing feedback like "it's complicated" needs a step and a persona attached before it can drive cuts. Ask testers where they hesitated, not whether they liked it.

### Lab report card plan, awaiting approval (2026-11-08)

**Files touched:** `docs/superpowers/plans/2026-11-08-lab-report-card.md` (new), this file. No code changed.

- Lewis's call: the confusion is mostly the instant reading. The plan restyles it as a Lab report card: Gabs's card line as a signed quote, a table (Card/Sun/Moon + the two lenses), then the remaining text, then a standout "Put it into practice". The profile's test section gets the same look.
- Also agreed: remove `DRAW.intro`, slim the gate, and replace all four defensive lines ("no proven power", "prompt, not a cause", two "not a forecast") with positive astrology-through-psychology wording (drafts for Gabs). Still to decide: E (where the stance appears) and F (profile booking buttons and order).

**Lessons learned**
- Brand stance matters as much as accuracy: the site should promote the astrology × psychology fusion, never talk astrology down. Disclaimers like "not a cause" or "not a forecast" read as negative even when the intent is careful.

### Lab report card built (2026-11-08)

**Files touched:** `components/lab/{LabNote,Reading,LabDraw,Gate}.tsx`, `components/lab/PracticeCallout.tsx` (new), `content/lab/ui.ts`, `content/lab/reading.ts`, `docs/superpowers/plans/2026-11-08-lab-report-card.md`.

- **Instant reading = Lab report card:** title → report (theme title, "Lab report" label, Gabs's card line as a quote signed "— Gabs", Card/Sun/Moon rows replacing the chips, astrological + psychological lens) → tradition and Moon paragraphs → cusp/zone notes → standout gold "Put it into practice" callout → stance line → thumbs vote. `composeReading` is unchanged; only the rendering moved.
- **`LabNote`** now takes optional `specimen`, `quote` and `label`. `test` is no longer a table row: when passed, it renders as a `PracticeCallout` under the table. Because of that, the profile's test section and the Big Three "Read the full note" notes picked up the new look automatically. That's the one profile change; F3 left everything else on the profile alone.
- **Removed:** `DRAW.intro` (the "Six of the 22 major arcana… projective choice" paragraph), the gate's "Step 04" eyebrow and its three tiles (folded into the lede). Email, birth time and consent are unchanged.
- **Positive tone (drafts for Gabs):** `STANCE`, `STANCE_LINE` ("astrology, read through a therapist's eyes"; this one is in her GABS VOICE file, so it needs her OK), `PROFILE_FLOW.chartLine`, `PROFILE_FLOW.upcomingLine`. The stance still shows in all three places (E3).
- **Verified:** `tsc` clean, vitest 299 passed, `next lint` clean, and a Playwright run through draw → birth → reading → gate at 390×844 and 1280×900 (compute route given a `geo`, dummy Supabase env). The profile wasn't checked visually because it needs the DB.

**Lessons learned**
- The reading's content functions were already separate from its layout (`composeReading` returns parts, `Reading.tsx` arranges them), so a full restyle needed no change to Gabs's copy or the tests. Keep that split.
- Changing a shared component changes every place it's used. `LabNote` sits inside profile `<details>` blocks too. Grep for usages before calling a change "reading only".

### /apply landing pages and the lp_r1 split test (2026-11-11)

**Branch:** `feat/apply-lp`, cut from `origin/main` (dfc93f8). It doesn't contain the Lab report-card work on `claude/determined-galileo-hix9nz`. Not pushed.

**Files created**
- Content (all `// DRAFT — Gabs to rewrite in her voice`): `content/apply/{concepts,offer,proof,faq,application,ui}.ts`, `content/apply/__tests__/content.test.ts` (DRAFT banner + Hard rule 4 banned-word check).
- Page: `app/apply/layout.tsx` (no site nav; consent banner and analytics), `app/apply/[market]/page.tsx` (server-resolved hero, `noindex`).
- Components: `components/apply/{LpContext,Hero,OfferBlocks,Proof,Faq,EmailCapture,ApplicationForm,LabMiniDraw,VariantA,VariantB}.tsx`.
- API: `app/api/apply/partial/route.ts` (step 1 email), `app/api/apply/route.ts` (application), `app/api/apply/route.test.ts`.
- Lib: `lib/experiments.ts` (+ test), `lib/apply/{validate,events,mailerlite,cal,booking,rateLimit,requestContext}.ts` (+ tests).
- SQL: `supabase/sql/lp_variants_v1.sql` (additive), `supabase/sql/lp_report_v1.sql` (SELECT only). Docs: `docs/ads/url-template.md`.

**Files changed**
- `middleware.ts`: `/apply/*` gets variant assignment and skips the Supabase session refresh (no auth there). Every other path still goes to `updateSession`.
- `lib/fbpixel.ts`: `trackLead` takes an optional `content_name`; new `trackSchedule`. Existing callers are unchanged.
- `app/api/webhooks/cal/route.ts`: after the normal booking sync, `recordLpBooking` logs `lp_call_booked` and tags `bookings`, but only when the booking's metadata has an /apply `lead_id`. It never throws.
- Unchanged (checked with `git diff origin/main`): `components/lab`, `content/lab`, `lib/lab`, `lib/astro`, `app/(public)`, `lib/booking.ts`, the homepage cards.

**How it differs from the session prompt**
- No `lib/events.ts` exists. The Lab helper is `lib/lab/events.ts`; it was left alone, and `lib/apply/events.ts` follows the same pattern and adds the experiment fields.
- `leads.source` stays `'website_form'` for /apply leads. A new `'apply'` value would need `DROP CONSTRAINT`. /apply leads are the rows with `experiment_id` set.
- `analytics_sessions` gets no new columns. Its rows are written by the `analytics_touch_session` RPC, so new columns would need that RPC replaced. Every `lp_*` analytics event carries `lp_variant`, `experiment_id`, `concept`, `market`, `qa` and the UTMs in `props` instead, and the readout uses those.
- Booking uses the Cal **embed popup** with a plain link as fallback, not a redirect. That way `bookingSuccessful` fires on our page, giving `lp_call_booked` plus Meta `Schedule` after consent. Name and email are prefilled. The metadata keys are `lead_id`, `lp_variant`, `experiment_id`, `concept`, `market` and `utm_*`.
- Variant B has its own email gate (`EmailCapture`), because the Lab `Gate` creates a Lab profile. It reuses `LabDeck`, `BirthForm`, `Reading` and `/api/lab/compute` unchanged.

**Dependencies added:** none. (PGlite 0.2.17, Apache-2.0, was installed only in a scratch folder to check the SQL. It is not in `package.json`.)

**SQL to run by hand:** `supabase/sql/lp_variants_v1.sql`. **Not run yet.** Until it runs, /api/apply still keeps every email (it falls back to a plain lead, and the answers go in `leads.notes`), but those rows have no variant tag. `lp_report_v1.sql` is read-only; run it whenever you want a readout.

**New env vars (set in Vercel, Production + Preview)**
- `LP_SPLIT`: `off` sends everyone to A. Leave it unset for the 50/50 test.
- `MAILERLITE_APPLY_PARTIAL_GROUP_ID` ("Apply — partial") and `MAILERLITE_APPLY_COMPLETE_GROUP_ID` ("Apply — complete"). Create both groups in MailerLite first.
- `NEXT_PUBLIC_APPLY_CAL_LINK`: the 15-minute event, e.g. `theastropsychelab/discovery-15`. It defaults to `theastropsychelab/15min`, which may not exist.

**QA (Phase 4)**
- Pass: `/apply/uk?c=c2` and `/apply/us?c=c2` show the c2 hero with £ / $. `?c=zzz` gives the default hero, and `/apply/fr` gives a 404.
- Pass: the variant is sticky (a cookie is never rewritten). `?v=b` forces B and sets `lp_qa=1`. `LP_SPLIT=off` gives A (unit test only; the server wasn't restarted with it).
- Pass: 200 real first visits through middleware split 99 A / 101 B. A seeded unit test also checks the 40–60% band.
- Pass: B flow draw → reading → email → offer → application, with and without a birth time (real compute route, place given as `geo`). The unknown-place message shows. The `/api/apply*` responses were stubbed in the browser, so no prod writes happened.
- Pass (unit test): the step 1 email upserts `leads` and calls MailerLite "Apply — partial". If the SQL hasn't run, the email is still kept. **Not checked against the live DB or MailerLite.**
- Pass (unit + browser): the Cal config carries `lead_id`, `lp_variant`, `concept` and the UTMs. **A real Cal booking and webhook weren't tested.**
- Pass: no request to facebook.com before consent. After "Sounds good", PageView loads and `Lead` fires on step 1 with `content_name=lp_r1_email`. A dummy pixel ID was used.
- Pass: the server logs held no test emails, birth data or answers. The route tests also assert that.
- Pass: `/lab` and the homepage are unchanged (git diff).
- **Not run:** Lighthouse. `next build` can't download Google Fonts inside the sandbox. Run it locally: `npx lighthouse https://<preview-url>/apply/uk?v=a --preset=perf --form-factor=mobile` (and `v=b`).
- Pass: the banned-word Vitest over `content/apply/*`. `tsc` clean, lint clean, full suite 342 passed / 1 skipped.

**Decision rule (fixed now, so nobody moves the goalposts)**
- Don't look before **300 unique visitors per variant**. (At 20% vs 30% email rate, about 290 per variant gives 80% power at 5% significance.)
- If one variant's email rate is **≥ 1.4×** the other's, **and** its calls booked aren't lower, send 100% of traffic to it.
- Otherwise keep A, the simpler page, and move on to testing heroes.
- Booked-call rate and close rate are **not** decision metrics before January. Log them; don't act on them.
- "Unique visitor" = one analytics session (sessionStorage, cookieless), the same for both variants.

**Open items**
- Final offer, price, instalments and cap in `content/apply/offer.ts` (all placeholders, `£TBC` / `$TBC`). The budget question's options must match the price.
- The c1–c5 heroes in `content/apply/concepts.ts` (TODO, from the Acquisition Bible).
- Gabs's voice pass on all of `content/apply/*`.
- Testimonial consents (`TESTIMONIALS` is empty, so the block is hidden).
- Credential wording in `content/apply/proof.ts` (Lewis + Gabs to confirm).
- The 60–90 s video (a fixed 16:9 placeholder box is in place).
- Set `NEXT_PUBLIC_APPLY_CAL_LINK`. Check that the Cal webhook subscription covers the 15-minute event, then book a test call and confirm a `lp_call_booked` row and that `bookings.lead_id` is filled.
- The B email promises "your full reading". Someone has to send it: a MailerLite automation on "Apply — partial" using `lab_card` / `sun_sign` / `moon_sign`.
- The `lp_v` / `lp_qa` cookies are set without consent. A/B-testing cookies are arguably not "strictly necessary" under PECR, so add them to the cookie notice, or confirm this is acceptable.
- One Lab theme line (`content/lab/themes.ts`, "Acceptance-based therapies…") can appear in B's reading. It's about research, not the offer, but check it's fine on an ad page.
- Decision-rule check date: when both variants pass 300 visitors. At current budgets, estimate it after week 1 and diary it.

**Lessons learned**
- Read the shared plumbing before planning the schema. A CHECK constraint on `leads.source` and an RPC-written `analytics_sessions` would each have forced a DROP or an RPC rewrite. Putting the fields in event props and using an existing source value avoided both.
- `.env.local` points at production Supabase and the real MailerLite key. Any local test of a write route would create real leads and subscribers. Run the dev server with placeholder Supabase/MailerLite env and stub the write calls in the browser; test the server side with mocked route tests.
- Variant assignment needs a request header as well as the cookie: on the first hit, the cookie is only on the response, so the page can't see it.
- Programmatic `focus()` doesn't always fire React `onFocus` in an unfocused tab. Fire "started" events on first input too.
- A banned-word test must ignore ids and comments. `id: "is-this-therapy"` tripped the word-boundary check.

### Lab demo in variant A (2026-11-11)

**Plan:** `docs/superpowers/plans/2026-11-11-apply-lab-demo.md`. Built on `feat/apply-lp`, with PR #20 (report card) merged into the branch, because #20 wasn't merged to `main` yet. Once #20 merges, its commits drop out of PR #21's diff.

**What changed**
- Variant A's static "How it works" is replaced by `components/apply/LabDemo.tsx`, a hands-on run of the method: Draw → Map → Read → [email] → Test. It has a sticky progress rail, and each step has an "In the Lab" line and an "In the programme" line (the second is behind a toggle on phones). After step 4 there's a bridge line and "Apply for a place".
- The demo is optional. The hero keeps "Apply for a place" and adds "Or try the method first ↓".
- One email state is shared by the demo and the application. Email given in the demo means application step 1 is skipped; email given in the application means the demo skips its gate.
- `components/lab/Reading.tsx` gets two optional props, `showPractice` and `showStance`, both default `true`. `/lab` renders exactly as before (render test in `components/apply/__tests__/reading-props.test.ts`).
- **Compliance fix:** PR #20 changed the stance line to "astrology, read through a therapist's eyes". `Reading` showed it on /apply too, including variant B, which breaks Hard rule 4. Both /apply readings now pass `showStance={false}`.
- The draw logic moved into `components/apply/useLabDraw.ts`, shared by B's `LabMiniDraw` and A's `LabDemo`.
- New copy: `content/apply/demo.ts` (DRAFT). New event: `lp_demo_step` with `{ step: 1–4 }` (1 = scrolled into view, 2 = card picked, 3 = reading shown, 4 = email given). `lp_draw_started`, `lp_reading_viewed` and `lp_email_captured` now carry `placement: "demo"` or `"mini"`.
- `lp_application_started` now fires on the first answer as well. It fires straight away only in B (`autoStart`), so a demo email in A no longer counts as starting the application.
- `supabase/sql/lp_demo_report_v1.sql` (SELECT only): A's demo drop-off by step. Checked on seeded PGlite data.

**What the split test now asks:** both variants contain the draw. A = offer first, with an optional demo mid-page. B = draw first, then the offer. So the test reads "does leading with the experience beat leading with the offer?" The metric (email rate per visitor) and the decision rule are unchanged. Emails from A's demo count as A's emails.

**QA:** `tsc` clean, lint clean, Vitest 348 passed / 1 skipped. Browser checks with placeholder env and stubbed email saves:
- At 375 px the full demo works, with the rail advancing.
- No practice step before the email, and no "therapist" line.
- After the email, step 4 shows and the application starts at step 2 of 6.
- The reverse path works: email in the application first, so the demo skips its gate.
- On desktop the programme notes show open.
- All eight events fire in order.

**Open items (new)**
- Gabs to review `content/apply/demo.ts`, especially the programme lines, which promise monthly draws, readings and experiment reviews. They must match the final offer.
- The stance line still names therapy on `/lab` itself. That's outside these pages and is Gabs/Lewis's call. /apply hides it.
- Merge PR #20 to `main`.

**Lessons learned**
- Merging upstream copy changes can break compliance on pages that reuse the component. Grep the merged copy against the banned list, not only `content/apply`.
- `<details open>` driven by a one-time phone check is simpler and kinder than closing notes on every re-render, which would undo what the visitor opened.
- Vitest here compiles JSX with the classic runtime. A render test needs `globalThis.React` set before rendering.

### /apply page A for the Q1 Lab: readiness plan changes 1–3 (2026-11-13)

**Branch:** `claude/apply-q1-lab`, off `feat/apply-lp` (PR #21, which already holds #20).

**What changed**
- Offer (`content/apply/offer.ts`): the Q1 Lab from Acquisition Bible v3 section 3. £429 / $549 paid in full, 10 places, four sessions in the weeks of 11 Jan, 1 Feb, 22 Feb, 29 Mar. No more "2027 Lab Programme", "£TBC" or instalments.
- Heroes c1–c5: hook 1 of each v3 concept, except c2, which uses hook 3 because its other hooks name Gabs's training (waits on OQ 5).
- Application: email + consent, then v3's three steps (by April / what keeps repeating / birth date and place, time optional). The name, chart-familiarity, focus and budget questions are gone; Cal asks for the name. Server checks the date is real (1900 to today) and the time is HH:MM.
- The Cal.com calendar now shows inline after the application (no pop-up), with the same metadata params.
- Proof sits straight after the price: the three site testimonials translated from Spanish and marked so, Gabs's photo, "Applying is free". `PRICE_TERMS.refund` and `termsHref` are null until OQ 7 and the terms page exist; each shows once set.
- Video box removed. Demo and FAQ copy now describe the Q1 Lab (FAQ gains a flexible-start answer from v3's draft rule, OQ 3).
- Split test is now OFF unless `LP_SPLIT=on` (was: on unless `LP_SPLIT=off`), so page A is safe without touching Vercel env.
- `lp_application_submitted` event detail is now `{ has_birth_time }` (was budget_ready, focus).

**Still open:** Gabs approves the translated testimonials, the c2 hero and OQ 1 (price, name, dates). `NEXT_PUBLIC_APPLY_CAL_LINK` must point at the real 15-minute event (Mon 16 Nov). The inline calendar was only seen with a made-up link (Cal shows its 404); check it in the fake-person test on Fri 20 Nov.

**Lessons**
- The browser pane refused `navigate` to the worktree's dev server, but `preview_start` with a `url` opened it.
- Translating a testimonial can import banned words ("acertada" → "accurate", "mejores" → "best"). Cut those phrases and mark the cut with "…".
## 2026-11-13 — Readiness plan changes 6, 7 (code part), 10

Branch `claude/readiness-site` (off main; separate from the apply-page PR #21).

- **Change 6, fonts:** only Spectral, Fraunces and DM Mono are preloaded now; Cormorant, Outfit, Syne, Instrument and Caveat load on demand. Preloaded per page: 17 files / 429 KB → 10 files / 186 KB (measured from the production build's HTML). Still to do: one Lighthouse run on the apply page on the Vercel preview.
- **Change 7, cookie choice:** accepting or declining the banner now records an `interaction` / `cookie_choice` event with `{choice, path}` in our own analytics (no DB change; respects `?internal=1`). `?internal=1` already existed, so flagging our devices is a manual step. Running the two SQL files and deleting the 6 test bookings stay manual for Lewis (no prod writes from Claude).
- **Change 10, homepage:** the welcome letter no longer opens by itself; it opens from the envelope. The three hero card thumbnails use next/image at 128px: about 28 KB in total instead of 1.2 MB.
- Not done: change 12's gate logging touches `app/lab` / `components/lab`, which v3 puts off-limits; needs Lewis's call.

### Admin UX: notes autosave, tab bar, home-screen app (2026-11-19)

**Files touched:** `lib/admin/autosave.ts` (new) + `autosave.test.ts` (new), `lib/admin/useAutosave.ts` (new), `components/admin/notes/NoteEditor.tsx`, `components/admin/AdminTabBar.tsx`, `app/admin/layout.tsx`, `app/admin/notes/[id]/page.tsx`, `public/lab-admin.webmanifest` (new), `public/admin-icons/icon-{180,192,512}.png` (new). No database changes.

- **Notes autosave:** title, client and note text save 1s after typing stops. The status line ("Saving… / Saved ✓ / Couldn't save: … Retry / Add a title to save") is sticky at the top of the editor. Pending edits are also flushed with a `keepalive` fetch when the page is hidden (app sent to background, phone locked), on `pagehide`, and when the editor unmounts (back link, tab tap). The "Save changes" button is gone.
- **No more shared busy flag:** to-dos, area, add and archive/delete each have their own busy state and their own inline error. Ticking a to-do and changing the area are optimistic and roll back on failure. Delete uses `ConfirmModal`, not `window.confirm`.
- **Layout fixes:** the note textarea grows with its content. Date inputs no longer overflow on iOS (`min-w-0 appearance-none`). Tick and delete targets are 44px. Phone side margins are now 16px (`px-4 md:px-6`). The note page has a "Today › Notes" breadcrumb.
- **Tab bar:** hidden while any text field has focus, so it no longer floats over the iPhone keyboard. It has press feedback and at least 8px of bottom padding, plus the real home-indicator inset.
- **Home-screen app:** Gabs uses `/admin` from her iPhone home screen. The admin layout now sets `viewport-fit=cover` (without it `env(safe-area-inset-bottom)` is 0, so the tab bar sat in the swipe-up zone, which eats taps), `appleWebApp` meta, a manifest and an apple-touch icon. **Gabs must delete the home-screen icon and add it again** (Share → Add to Home Screen) to pick these up.
- **Verified:** Playwright on iPhone 13 emulation against a temporary harness page with stubbed APIs (removed before commit): debounced single save, empty-title block, error + Retry, to-dos usable mid-save, flush on hide, no horizontal overflow. **Not verified:** real iOS keyboard and home-indicator behaviour; check on Gabs's phone.

**Lessons learned**
- The `/admin` middleware check is `pathname.startsWith("/admin")`, so a public file like `/admin.webmanifest` would be redirected to login (manifest fetches send no cookies). Keep admin assets outside the `/admin` prefix (`/lab-admin.webmanifest`, `/admin-icons/*.png`; PNGs are excluded from the matcher anyway).
- With autosave, don't copy the server's normalised value (trimmed title) back into the input: it eats a trailing space mid-typing. Track what the user typed as "saved".
- Don't `dispose()` an autosaver in a React effect cleanup: strict mode runs cleanup then re-runs the effect on the same instance. Flush in cleanup, dispose only on an explicit discard (e.g. after delete).
- Avoid `router.refresh()` after every autosave on the note page: it re-runs the server component and re-signs the photo URLs, so the images reload. Refresh once on unmount instead.
- Vitest runs in `node` here, with no testing-library. Put hook logic in a framework-free controller (`createAutosaver`) with injectable timers and test that.

---

## Ad landing page: what to carry into the mockup from the other versions (2026-12-06)

**Files touched:** `SESSION_NOTES_astro_psyche_lab.md` only. Review session; no code or SQL changed.

**Compared:** the "Why · Where · How" mockup (`docs/prototypes/why-where-how-landing.html` on `claude/awesome-galileo-99slmb`, artifact "Why Where How Landing") against `/apply/[market]` variants A and B on `feat/apply-lp` (PR #21, still open and unmerged, so the lp_r1 split never produced data).

**Decision:** the mockup is the layout: video at the top, quiz above the fold, the page's one job is booking the free call.

**Worth keeping from /apply**
- Hero chosen per ad with `?c=`, resolved on the server (`content/apply/concepts.ts`). Re-key it to the filming hooks H1–H4.
- The email saved at the start of the form (`/api/apply/partial` + MailerLite "Apply — partial"). The mockup asks for email last, so anyone who drops out partway is lost.
- Inline Cal embed carrying `lead_id`, UTMs and Meta `Schedule` after consent, plus `recordLpBooking` in the Cal webhook. Already built and tested; don't rebuild it in `/start` on `/api/leads`.
- The three real testimonials, translated and marked (`content/apply/proof.ts`), in place of the mockup's placeholders.
- A "Not for" line covering crisis support, the flexible-start FAQ, "Applying is free and doesn't commit you".
- Cap and refund only shown once real (null hides them). Banned-word Vitest over content. A layout without site nav, and `noindex`.

**Drop:** Variant B (Lab draw first). It puts the call behind a reading. The Lab demo in Variant A competes with the video as the "how it works" block.

**Conflicts to settle before building**
- The offer: mockup €499 / 20-min call / 4 × 1:1 vs /apply £429 · $549 / 15-min call / Q1 Lab with tracker and report. Which market and currency do the ads target?
- Credentials: the mockup says "Psychotherapist" and "10 years in a therapy room"; /apply holds that back pending OQ 5 and strips "therapist" lines under Hard rule 4. Its FAQ says "Is this therapy? No"; the mockup's answer differs.

**Lessons learned**
- Several landing versions lived on different branches and in an artifact, each internally consistent. Comparing their offer facts side by side (price, call length, credential) surfaced the conflicts faster than reviewing their layouts.
- Unmerged experiment branches carry reusable plumbing. Check open PRs before planning a new route.

### /apply variant A rebuilt on the video mockup, US offer (2026-12-06)

**Branch:** `claude/kind-cray-s3vhdt`, with `feat/apply-lp` (PR #21) merged in. Lewis: the US offer is real ($549, Q1 Lab, 15-min call). Credential wording is not final, so the page goes without it.

**Files touched**
- New: `content/apply/landing.ts` (mockup copy, DRAFT), `components/apply/{LandingHero,Video,LandingSections,StickyCta}.tsx`.
- Changed: `components/apply/VariantA.tsx` (mockup order; the Lab demo is gone from A, `LabDemo.tsx` left in place but unused), `components/apply/ApplicationForm.tsx`, `components/apply/{OfferBlocks,Proof,LpContext}.tsx`, `content/apply/{concepts,application,proof,faq,offer,ui}.ts`, `app/api/apply/route.ts` (submitted event also carries `fit`, `budget`), tests in `content/apply/__tests__`, `lib/apply/__tests__`, `app/api/apply/route.test.ts`.
- No SQL, no Supabase, no env changes. Variant B unchanged apart from the shared form.

**Behaviour**
- Form order: one-tap "Which sounds more like you?" → email + consent (partial lead saved) → by April → what repeats → "$549… within reach?" (Yes / Not right now) → birth date and place → inline Cal. "Not right now" ends the form, logs `lp_not_now` and links to `/lab?src=ad`. New events: `lp_fit_answered`, `lp_not_now`, `lp_video_played`, `lp_video_completed`.
- `CREDENTIAL` is `null` (draft kept in a comment); About hides the line. The only "therapy" text on the page is the FAQ question "Is this therapy?" (answer: No).
- Video: hidden on the live page until `VIDEO.src` is set in `content/apply/landing.ts`; QA mode (`?v=a`) shows a labelled placeholder.
- Default hero = the mockup headline; `?c=c1…c5` heroes unchanged.

**Reversed an earlier decision:** v3 removed the budget question; the mockup brings it back as a price check with a downsell. Watch `lp_not_now` vs bookings.

**Verified:** vitest 398 (397 pass, 1 skipped), `tsc` clean, `npm run lint` no errors. Playwright with placeholder Supabase env and stubbed `/api/apply*`, `/api/analytics`: 390 px happy path to the calendar, not-now path, empty-answer error, sticky button, desktop 1280 px, no video placeholder for live visitors. `npm run build` not run (Google Fonts can't download in the sandbox). Cal calendar not seen (cal.com blocked).

**Open:** credential wording (OQ 5); the video file and captions; H1–H4 hero re-key; `NEXT_PUBLIC_APPLY_CAL_LINK`; run `supabase/sql/lp_variants_v1.sql` by hand (not prod by Claude).

**Lessons learned**
- A choice step that advances on tap needs the tapped value passed straight into validation; the state update hasn't landed yet when the check runs.
- Placeholder Supabase env plus route stubs in Playwright is enough to walk the whole /apply flow without touching production.

### Landing page video script for Gabs (2026-12-06)

**Files touched:** `components/apply/Video.tsx` (frame now 9:16, height capped at 42svh), `content/apply/landing.ts` (video length 1:35, caption, placeholder), this file. Script lives in the Claude Doc "Gabs — landing page video script (Q1 Lab)" (https://claude.ai/artifact/345bp7pBBpmLdyLzLiANv7).

- **Decision:** the page video does not reuse the ad's full raw cut (the filming doc's plan). It picks up where the ad stopped: two walls → the story you still believe → Why · Where · How → the Q1 Lab offer and $549 → the free 15-min call → next step, pointing at the form. About 235 words, 1:35.
- Alternates: one opener per hook (H1–H4), a no-price take of the offer beat, a credential sentence only once agreed.
- **Measured at 390×844:** with a 9:16 video the quiz starts at about 892 px, just below the first screen (it was 1,044 px at a 60svh cap). A vertical video and the quiz can't both fit on the first screen; the video's last beat points down instead.
- Conflicts found in the filming doc: Gabriela (ads) vs Gabs (page); B6 "one change a month"; H3 beat C uses "best" (do-not-say list).

**Lessons learned**
- Check the format the video is filmed in before building its frame: the page had a 16:9 box while every clip is shot 9:16.
- Measure "above the fold" claims in the browser; my first comment claimed the quiz fit on the first screen and it didn't.

### PR #25 opened (2026-12-07)

**Files touched:** this file only. PR #25 (`claude/kind-cray-s3vhdt` → `main`) contains PR #21 (`feat/apply-lp`) plus the landing rebuild; #21 can be closed once #25 merges. `npm run build` passed this time with placeholder Supabase env (Google Fonts downloaded fine).

**Lesson:** a branch built on an unmerged feature branch carries that whole PR. Say so at the top of the PR description and name the commits that are new.

## 7 Dec 2026 — /apply notes round (PR #25)

What changed: bio moved to the top with a large photo (About section removed below, so it isn't shown twice); "Who this is for" cut; one-tap question now has Lewis's 4 options (`results_gap`, `copied_routines`, `lose_motivation`, `discipline`); inclusions rewritten (no session dates, Sunday newsletter, before/after check-in, astrocartography magazine €100); FAQ answers replaced with Lewis's wording, tidied.

Lessons:
- Cutting "who it's for" also cut the "not for you if" list, including the crisis line. If that line matters for Meta review or care, it needs a new home (FAQ or footer).
- The FAQ "Is this therapy?" answer now names Gabs as a trained psychotherapist. That's a deliberate exception to Hard rule 4: it's allowed in `content/apply/__tests__/content.test.ts` (`ALLOWED_LINES`). Gabs still has to confirm the wording.
- Changing a choice question's option values means updating three test files (`lib/apply/__tests__/apply.test.ts`, `app/api/apply/route.test.ts`, the content test). Old leads keep the old values (`same_wall`/`past_wall`/`both`) in `leads.application`; reports should treat them as a separate set.
- With the video hidden (no file yet), the form starts at about 665px on a 390×844 phone, so it is just inside the first screen. Once the video is added, the bigger bio pushes the form below the fold.
- The € value shown on the US page is a currency mismatch to fix before launch.

## 8 Dec 2026 — call framework, headline, problem quote, FAQ link (PR #25)

What changed: "What happens on the call" now follows Lewis's three-part framework (introductions → how the astrology + psychology method works → the Q1 plan mapped from their chart); FAQ "What happens on the call?" matches. New default headline and "What Gabs hears most in sessions" quote, both drafted by Claude to match the four one-tap options (no wording was given). The "heads-up for 2027 / Astrocartography Magazine" inclusion is removed (that also clears the € issue). The last FAQ answer links to https://theastropsychelab.com/?src=apply via a new optional `link` on `FaqItem`.

Lessons:
- "Change the title" with no wording = Claude drafts and flags it. The default headline no longer repeats the ads' shared body line, so the ad and page match less closely; watch drop-off on the first screen.
- A three-part call (intro, method, personal 90-day plan) is a lot for 15 minutes; if calls overrun, either lengthen the Cal event or trim the copy's promise.
- Files touched: `content/apply/landing.ts`, `concepts.ts`, `offer.ts`, `faq.ts`, `components/apply/Faq.tsx`.
- Headline revised (same day): "It was never about discipline. *It was about pouring it into the wrong container.*" Lewis wants the hero to say discipline aimed at the wrong goal or the wrong habits is still useless, not a one-liner about results. File: `content/apply/concepts.ts`.
- Vercel preview showed "Error Code: 404. Cal Link seems to be wrong." after the form. Cause: `NEXT_PUBLIC_APPLY_CAL_LINK` isn't set on Vercel, so `lib/apply/cal.ts` falls back to `theastropsychelab/15min`, which doesn't exist on Cal. Fix is config, not code: create the 15-min event in Cal, set the var in Vercel (Preview + Production), redeploy (NEXT_PUBLIC_ vars are baked in at build). The sandbox can't reach cal.com, so Claude can't check slugs.

## 9 Dec 2026 — landing video added (PR #25)

What changed: Gabs_landing_video_4x5_v4 re-encoded to `public/videos/gabs-landing-q1.mp4` (720×900, H.264 CRF 25, faststart, 8.1 MB from 19.6 MB) with poster `public/images/gabs-landing-q1-poster.jpg`. `content/apply/landing.ts` VIDEO points at it (1:00); `components/apply/Video.tsx` frame is 4:5, no native controls (their bar covered the burned-in captions), a "Tap for sound" button and tap-to-pause instead; new event `lp_video_unmuted`. `middleware.ts` matcher skips .mp4/.webm/.vtt so video range requests don't run the Supabase session check.

Lessons:
- Playwright waits with `networkidle` never finish on a page with an autoplaying video; use `load`.
- Native video controls sit over burned-in captions. Check with a screenshot before shipping any captioned video.
- A 9:16 version also exists (same 60 s). Not used on the page: at phone width it would be about 600 px tall and push the form further down. Keep it for Stories/Reels ads.
- The video's captions say "psychotherapist and astrologer": the credential is now on the page in both the FAQ and the video.
- With the bio, the longer headline and the video, the form starts about 1,190 px down on a 390×844 phone (about 1.4 screens).

## 9 Dec 2026 — video below the form, "Gabriela", 20-minute call (PR #25)

What changed: `<Video />` moved from `components/apply/LandingHero.tsx` to just under the form in `components/apply/VariantA.tsx` (form now at about 720 px on a 390×844 phone, video at about 1,425 px). Every visible "Gabs" on /apply is now "Gabriela" (string lines only in `content/apply/*.ts`; code comments and the required `// DRAFT — Gabs to rewrite in her voice` header left alone). Call length 15 → 20 minutes in `content/apply/{application,landing,ui,offer,faq}.ts`; the default Cal slug in `lib/apply/cal.ts` is now `20min`.

Lessons:
- The video ends with "the first question is right below this video", but the form is now above it. Gabriela would need a re-cut ending, or the line becomes wrong.
- The rest of the site (Lab, About, blog, emails, AI prompts, admin) still says "Gabs": around 40 files, left out of this PR on purpose.
- The Cal event itself must be 20 minutes, and `NEXT_PUBLIC_APPLY_CAL_LINK` must point at it. The page copy alone doesn't change the booking length.
- To rename in content files without breaking the DRAFT-header test, only change lines that aren't comments.

## 9 Dec 2026 — "Gabs" → "Gabriela" across the site (PR #25)

Files: `app/(public)/about/page.tsx` (title + description), `app/(public)/blog/[slug]/page.tsx` (author byline), `lib/jsonld.ts` (Person name for Google), `content/lab/offers.ts` ("Work with Gabriela"), `content/lab/ui.ts` (signature + two session prompts), `app/admin/page.tsx`, `components/admin/InspirationClient.tsx`, and the AI prompts in `app/api/{inspiration,repurpose,suggest-reply}/route.ts`, `lib/transits/build{Horoscope,Draft}Prompt.ts`, `lib/notes/prompt.ts`.

Left as "Gabs" on purpose:
- `components/Testimonials.tsx`: a client's own words (EN + ES); changing them would alter a quote. Ask the client, or swap in a new quote.
- `lib/transits/buildDraftPrompt.ts`: keeps `Gabriela ("Gabs")` so the model knows both names.
- Code comments, DRAFT headers (the content tests check them), test names, a mock file name, and a seed row in `supabase/migrations/013_*.sql` (never edit applied migrations; production is off limits).
- Outside the repo: blog post bodies stored in Supabase, MailerLite email templates, Cal.com event and profile name, Instagram bio. These must be changed by hand.

Lesson: rename only lines that aren't comments, then check the rendered pages for leftover names (`curl` the page and grep), not just the source.

## 12 Dec 2026 — /apply hero: new Q1 2027 copy, credential in the bio

Files: `content/apply/concepts.ts` (default hero: new `kicker` "Your Q1 experiment for 2027", new subhead, new `body` paragraph; optional `kicker`/`body` fields on `Hero`), `components/apply/LandingHero.tsx` (renders `kicker` above the H1 and `body` under the subhead), `content/apply/proof.ts` (`CREDENTIAL` set: "Gabriela is a trained psychotherapist and astrologer…"; shows in the bio on /apply via `LandingBio` and in `Proof.tsx`).

Decisions (Lewis):
- "Trained psychotherapist & astrologer" goes in the **bio only**, never the hero or ad copy. Reason: Hard rule 4 / Meta health-claim review, and the FAQ says "it isn't a substitute for therapy" — a therapist-led hero contradicts that. OQ 5 is now partly settled; **Gabs still to confirm the wording and where she is licensed** ("psychotherapist" is a regulated title in many US states and some EU countries).
- Full copy used, including first-person "we'll explore" (the rest of the page speaks about Gabriela in third person — revisit if it reads oddly).

Checked: `npm run lint` (no new warnings), `npm test` (55 files / 406 passed), `npm run build` (ok), and a screenshot of /apply/us at iPhone 13 size.

Open / risk:
- **Above the fold:** on a phone the hero now fills the first screen; the booking quiz ("Start here") starts below it, behind the cookie banner. Watch quiz-start rate against last week; if it drops, cut the `body` paragraph first.

Lessons:
- `Hard rule 4` comes from the Acquisition Bible v3 (not in the repo); the enforced list lives in `content/apply/__tests__/content.test.ts`. A credential with "therapist" passes only through `CREDENTIAL`, which must contain the word "background".
- Global Playwright isn't found if `NODE_PATH` points at the project's `node_modules`; use `NODE_PATH=$(npm root -g)`. `/apply/us` never reaches `networkidle` (video/analytics), so wait for `load` plus a short delay.

## 14 Dec 2026 — Meta Lead = booked discovery call; pixel on production only; $589

What broke:
- The Meta ad set optimises for **Lead**, but Lead fired on any email (booking-form step 2, newsletter, Lab Draw). A booked call sent only Schedule, so Meta was optimising for emails, not calls.
- Vercel preview deployments (`astrolab-git-…vercel.app`) loaded the pixel and sent PageViews to the live dataset, because the pixel ID env var is set for Preview too.
- PR #26 was merged before its last commit ($549 → $589) reached it, so `main` kept $549.

Fix:
- `lib/fbpixel.ts`: `trackBookedCall` sends Lead (`q1_lab_discovery_call`, `eventID: lead_<leadId>`) and Schedule (`schedule_<leadId>`) on Cal's `bookingSuccessful`, once per lead per session (`onceInSession`). Every email now sends `CompleteRegistration` (`lp_email` / `newsletter` / `lab_draw`).
- Pixel loads only on `theastropsychelab.com` / `www.`: `components/MetaPixel.tsx` checks the browser host after mount, and every `fbq` call and `adMatchParams` (the server Schedule flag) check it too. A hostname check rather than `VERCEL_ENV` because it runs in the browser with no env setup and also covers localhost.
- Consent unchanged (Lewis): US starts opted in with no banner; everyone else gets the opt-in banner on /apply.

Lessons:
- "Lead" in Ads Manager is whatever the code calls Lead. Check what fires it before choosing the optimisation event.
- A browser that once chose "No thanks" shows no banner and no pixel; audit tracking in a fresh private window (and `?geo=US` locally).
- Before merging a PR, check its head commit is the one you expect; a commit pushed during the merge is left out.
- Don't run `npm run build` in a folder whose `next dev` preview is running: both write `.next/`.
- Server Lead and Schedule (added the same day): sent from the **Cal webhook** (`lib/apply/booking.ts` `sendLpConversions`), not from `/api/apply`, because `/api/apply` runs at form submit, before a time is picked. `/api/apply` only captures the visitor's IP and user agent (with consent, on production) into Cal metadata. Same event IDs as the browser; once per booking via the `lp_call_booked` dedupe key. `META_CAPI_ACCESS_TOKEN` and `META_PIXEL_ID` set in Vercel production by Lewis.
- The Cal webhook doesn't wait for Gabriela to approve a booking: `BOOKING_REQUESTED` counts as booked.

## 15 Dec 2026 — /apply application answers in /admin/leads

Built (branch `claude/quirky-gates-k0fi3v`, no PR yet):
- `/admin/leads` now has an **Application** column (Started / Applied / Booked, blank for non-/apply leads), an **Answers** expand row showing each answer under its live question label, a stage filter (All leads / Any /apply stage / Started / Applied / Booked), a **Hide test leads** toggle (on by default, hides `@example.com`), and the CSV export carries stage, submitted-at and one column per answer.
- Files: `types/index.ts` (Lead gets `application`, `application_submitted_at`, `lp_variant`, `experiment_id`, `concept`, `market`, `utm_content`, `utm_term`), `app/admin/leads/page.tsx` (reads `lp_*` lead_events, derives stage per lead), `components/admin/LeadsListClient.tsx`, new `components/admin/leads/ApplicationAnswers.tsx`, new `lib/apply/applicationDisplay.ts` + `lib/apply/__tests__/applicationDisplay.test.ts` (14 tests).
- No migrations, no SQL run anywhere. Checked locally against a mock Supabase server with fake data (scratchpad only).

Findings / lessons:
- /apply answers lived in `leads.application` with no admin view; the only way to read them was SQL.
- RLS: migrations 013 and 015 give `lead_events` an admin `FOR ALL USING (public.is_admin())` policy, so admins can SELECT it **per the repo**. Not verified in production (no SQL against prod). If the policy is missing there, the page doesn't break: it logs `[admin/leads] lead_events read failed`, shows an amber banner, and stages come from the lead row only (Booked can't be shown, it degrades to Applied).
- Stage is "furthest reached": Booked > Applied > Started. A lead with lp events but `experiment_id` null (the email-only fallback in `upsertApplyLead`) still gets a stage, so the badge isn't hidden by the fallback.
- Migrations are applied by hand with no record of which ran; `017` (`lab_geocode_cache.candidates`) still needs verifying in production.
- Silent fallbacks hide schema problems: `saveApplication` writes answers to `notes` and `upsertApplyLead` saves an untagged email-only lead when columns are missing. Those leads show as non-/apply here, with answers only in Notes.
- Test leads (`@example.com`) sit in production and inflate counts; the admin now hides them by default, but the rows still need deleting by hand (Lewis).
- The lead_events query filters by `type` (not by a list of lead ids) and pages in 1000s, so neither URL length nor PostgREST's row cap truncates it. The `leads` query itself is still unpaged (pre-existing; fine below 1000 leads).

Still open:
- Verify the lead_events admin policy and 017 in production by hand.
- Delete the `@example.com` test leads in production.
- Consolidated Leads section rebuild (out of scope).

### Migration audit: which migrations main still needs (2026-11-08)

**Files touched:** `SESSION_NOTES_astro_psyche_lab.md` only (read-only audit; nothing applied to production).

- Compared `supabase/migrations/` on `main` (dfc93f8) with the "Astro lab" project (`nekpalyvjeaskdchrgih`), using `list_migrations` plus read-only catalog `SELECT`s.
- **Outstanding: `018_lab_reading_feedback.sql` only.** Missing in prod: table `lab_reading_feedback`, views `lab_reading_signal` / `lab_reading_signal_summary`, index `idx_bookings_attendee_email_lower`.
- 001–017 are all present by schema, even though 001–003, 005, 006, 009, 010, 012 and 013 are not in `supabase_migrations.schema_migrations` (they were run in the SQL editor).
- `events` has 0 rows, so the 005 seed is not present (or was deleted). Its May 2026 dates are past, so it doesn't need re-running.
- Prod history has `061_user_hypotheses` and a `bill-documents` bucket, and neither is in this repo. They're from another app on the same project, or unknown.

**Lessons learned**
- `list_migrations` isn't a reliable view of prod here, because much was applied by hand. Check catalog objects (tables/views/indexes/columns) to judge what's applied.
- Don't run `supabase db push` against prod as-is: the CLI would see 001–003, 005, 006, 009, 010, 012, 013 and 018 as pending, and re-running the 003/009 `CREATE POLICY` statements (no `IF NOT EXISTS`) would fail, while 002/005/006 would duplicate seed rows.

### Exploration: love / career lenses on the Lab read (2026-11-08)

**Files touched:** this notes file only (research session, no code).

- **Question:** how to add life-area angles (love, career) to the instant read without losing the lab-report style.
- **Finding:** the read already has one lens axis: 8 themes (`content/lab/themes.ts`) chosen by the card. Love/career would be a second, orthogonal axis (domain). Content cost scales with themes × domains (8 × 2 = 16 blocks), not cards × signs, as long as the domain layer hangs off the theme.
- **Chart hooks already exist:** `PLACEMENTS.Venus` and `PLACEMENTS.Saturn` (`content/lab/placements.ts`) give a love and a work placement per sign; a real career read wants the MC / 10th house, which only exists with a birth time.
- **Options compared:** A keep as is; B ask the area before the draw; C reading-level toggle after the read; D domain lenses only on the gated profile; E full per-card domain readings (rejected: content explosion). Recommended: C first, measure toggle clicks, then decide on B or D.
- **Signal gap:** `lab_reading_signal` / summary (018) has no domain column, so measuring C needs a new migration file. Write it, test on local Postgres; do not apply to production.

**Lessons learned**
- Before adding an "angle", check whether it is a new axis or a renaming of an existing one; here the 8 themes are already lenses, so the new work is the domain axis.

---

# Ad landing page mockup — "Why · Where · How" (€499, 90 days, 1:1)

**Session date:** 2026-11-20
**Status:** Standalone HTML mockup only. Nothing in `app/` changed. No DB, no Supabase, no migrations.

## What was made
- `docs/prototypes/why-where-how-landing.html` — mockup source (photo is an `__IMG__` placeholder; swap for `/images/gabriela_door.jpg`).
- Published as a private claude.ai artifact for review.

## Structure (Hormozi + the LeadAdvisor-style VSL example)
Hook headline that repeats the ad's shared body line → offer line (price, 4 sessions, free call, scarcity) →
video → multi-step quiz above the fold → two avatars (from Hook 1) → problem in client's words (Hook 3) →
mechanism (WHY · WHERE · HOW) → value stack → guarantee → about Gabs → testimonials → FAQ → repeat CTA. Sticky CTA on mobile.

## Decisions / deviations from the ad brief
- **Quiz order changed.** Q1 is now a one-tap "which sounds like you" (same wall / past the wall / both).
  The brief's Q1 (open-text goal) is high-friction as a first step; tap-first raises start rate. Brief Q1 moved to step 2.
- **Price qualifier "Not right now" routes to the free Lab** instead of a dead end (downsell, keeps the lead).
- **Birth data folded into the contact step** as optional, not its own step.

## Open items for Gabs (highlighted in the mockup)
- Real number of places (scarcity must be true).
- Value stack: only 4 sessions / 90 days / 1:1 are confirmed. Session length, chart prep, between-session prompts,
  message access and "2027 map" are **proposals**; each needs a yes/no and a stand-alone price.
- Guarantee wording (proposed: refund if session 1 isn't right).
- Payment plan amount (placeholder 2 × €259).
- Two real, outcome-specific testimonials.
- Language/location, "is this therapy?" wording.
- Landing-page video (≈90 s: ad body + who it's for + what happens on the call).

## Lessons
- Video upload had no transcript and the Whisper model host is blocked by the session proxy; frames were enough
  to read the example's structure, but the narration was not available. Ask for a transcript next time.
- The ad brief (hooks, body, ad text, booking questions) was not in the repo or Drive; it came from chat. Worth saving
  it to `docs/` so future sessions can match landing copy to ad copy.

## Revision 2026-11-22: page goal = book the intro call (not sell the program)
Lewis confirmed the page's only job is booking the free 20-min call; Gabs converts to €499 on the call.
- Offer line and quiz header now lead with "Free 20-min call · No payment today"; €499 stays visible as a qualifier.
- Added "What happens on the call" (3 steps) right under the quiz, to take away the fear of a sales call.
- Value stack: per-item prices and "total value" anchor **removed from the page** and moved to Gabs' call script.
- Guarantee block reframed as "the call is free and isn't a pitch"; the program refund stays as a proposal.
- Added a post-booking note: thank-you video + reminders 24 h / 1 h before, to protect show-up rate.
- **Lesson:** confirm the page's single conversion action before writing copy. Version 1 assumed a sell-on-page
  structure and had to be reworked.
- **Metrics to judge the ads by:** cost per booked call, show-up rate, call→paid close rate (the ad brief already says
  judge on booked calls after ~7 days).

## Next session prompt (build into the app)
Build `/start` from `docs/prototypes/why-where-how-landing.html` once Gabs confirms the highlighted items.
**Files to touch:**
- `app/(public)/start/page.tsx` — new route (noindex; ad traffic only)
- `components/start/QualifyQuiz.tsx` — new multi-step form; on submit POST `/api/leads` with answers, then show Cal.com inline embed prefilled
- `app/api/leads/route.ts` — accept quiz answers (`source: 'ad_99d'` or similar); check the `leads.source` CHECK constraint first, a schema change is a **hand-run SQL file**, never applied to production by Claude
- `components/CalendlyBooking.tsx` / Cal.com embed — reuse, new event type for the 20-min fit call
- `lib/fbpixel.ts` — fire `Lead` on quiz submit and `Schedule` on Cal booking (consent-gated via `ConsentContext`). Optimise the Meta campaign for `Schedule`, not `Lead`
- `app/(public)/start/booked/page.tsx` — thank-you page: what-to-bring video, add-to-calendar
- Cal.com event settings (not code): 24 h + 1 h reminders on the fit-call event type
- `SESSION_NOTES_astro_psyche_lab.md` — append notes
**Do not touch:** admin, Supabase production, existing `/lab` flow.

## 16 Dec 2026 — first read of Meta ad traffic to /apply (read-only SQL)

Read-only SELECTs on the production project (no writes, no migrations), around midday 16 Dec. Ad traffic = `lp_view` with `utm_source=meta`, excluding QA and bot sessions.
- ~142 ad sessions since 14 Dec (most of them on 16 Dec). One campaign (`q1lab_dec_us`), one ad (`US_Q1_Lab_Experiment`), variant A only, market US.
- Funnel: CTA click 5 (3.5%) → fit answered 4 (2.8%) → email 3 (2.1%) → application 0 → booked 0. 2 of the 3 emails chose "Not right now" on the price question; at least one went on to the free Lab.
- Attention: median session ~4 s; 66 of 112 sessions with a session_end lasted under 5 s; only 10 lasted over 30 s. `lp_video_played` (22%) is mostly autoplay: median session for players ~4.7 s, 4 completions, 1 unmute.
- Desktop is 1/3 of sessions (47) with zero form starts and p75 ~6 s. ~9% of sessions came from outside the US although the campaign targets the US.
- The booked call on 15 Dec didn't come from an ad (no UTMs).

Lessons:
- `/apply` sends no `section_view`, so there's no scroll depth; time-on-page has to come from session_start → session_end.
- `lp_video_played` fires on autoplay, so it doesn't measure interest; use `lp_video_unmuted` / `lp_video_completed`.
- Spend, impressions and CTR aren't in Supabase; cost per email needs Ads Manager numbers.

### Correction, same day: reconciling with Ads Manager (read-only SQL)
- **I was wrong that ads had no booked calls.** Meta's 1 Lead (15 Dec) is the booked call at 16:19 UTC on 15 Dec. That visit came from `l.facebook.com` with **no UTMs**, so a `utm_source=meta` filter misses it. Count ad traffic as UTM **or** a facebook.com/instagram.com referrer, and remember Facebook-referred visits also existed on 13 Dec, before the campaign started (organic).
- Ads Manager days line up with US time: 15 Dec spend $34.64 (the day's cost per lead), so 16 Dec spend ≈ $25.84 and 14 Dec ≈ $0. LPVs 12 / 47 = 15 / 16 Dec. Our sessions (PT/ET days): 14 Dec 8, 15 Dec 22, 16 Dec 10 before 19:00 UTC.
- 16 Dec 19:00–21:00 UTC: a burst of 300+ `utm_source=meta` sessions (~5/min, up to 12/min), ~45% desktop, half with no referrer, 2 real actions out of 312. Meta's 47 LPVs on 16 Dec need part of this burst to be real ad clicks, but the behaviour looks low-quality or non-human. The 18% link CTR (1–2% is typical) points the same way. Check the placement breakdown (Audience Network) in Ads Manager.
- Lessons: read Ads Manager's day split in the account timezone; a cost per lead shown per day gives that day's spend; our sessions (one per tab) aren't clicks and aren't LPVs (LPV needs the pixel to load).

### Resolved: the 16 Dec burst is Audience Network (Ads Manager placements + read-only SQL)
- Ad account timezone is **AST (UTC−4)**. Meta's day split 12 / 47 LPV = 15 / 16 Dec AST.
- 16 Dec AST: Meta 372 link clicks, 121 LPV, 0 leads; Audience Network = 365 of 372 clicks (98%), $9.84 of $28.07, CPC $0.02–0.03, CTR 38–52%. Supabase (UTM or FB/IG referrer, AST day): 381 sessions, 173 "desktop", 182 no referrer, 3 sessions did anything. Sessions ≈ clicks, so the burst was paid Audience Network clicks.
- 15 Dec AST (mostly Facebook placements): $34.64, 12 LPV; Supabase 19 sessions, 5 acted, 1 booked call = Meta's 1 Lead.
- "Desktop" is our fallback: `lib/analytics/device.ts` returns desktop for any UA without a mobile/tablet marker, so in-app SDK webviews or ad-verification fetchers land there. The raw UA isn't stored, so it can't be proven.
- Settings: Advantage+ placements, no account-level placement exclusions, $30/day campaign budget, URL params `utm_source=meta&utm_medium=paid_social&utm_campaign=q1lab_dec_us&utm_content={{ad.name}}` (no placement macro).
- Lessons: an 18%+ link CTR is a placement problem, not a creative win; add `{{placement}}` / `{{site_source_name}}` to URL params so Supabase can split by placement; judge the landing page on Facebook/Instagram traffic only.
