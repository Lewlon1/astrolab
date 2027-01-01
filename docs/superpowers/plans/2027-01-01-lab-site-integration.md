# Lab profile: connect it to the website

Date: 2027-01-01 · Branch: `claude/stoic-brown-eobke6` · Status: plan only, nothing built yet

**Goal:** someone picks a card, creates a free Lab profile, and then either goes back to the site or books a session, with no dead end on the way.

Confidence tags: **[Certain]** seen in the data, the code or a test run. **[Likely]** strong inference. **[Guessing]** estimate.

## In short

1. **The readings have 9 votes: 3 👍 and 6 👎.** The three 👍 look like our own tests. Every vote from a real visitor is a 👎.
2. **No visitor has ever opened a Lab profile.** Four people signed up in December. All four were left on "Check your inbox", and none of them used the emailed link.
3. **Nothing busy links to the Lab any more.** `/apply` stopped linking to it on 25 Dec, and nobody has drawn a card since.

So the order is: switch the profile on, fix the reading, finish the booking step, connect the Lab and the site in both directions, then open the doors. This order costs no time. The busiest door (`/apply`) should stay as it is until 8 Jan, because a 14-day comparison of its form is running.

## What the votes say

The question was "Did this reading resonate?"

| When | Who | 👍 | 👎 |
|---|---|---|---|
| 8–9 Nov 2026 | Our own tests **[Likely]**: desktop, no campaign, two arrived from GitHub | 3 | 0 |
| 16–24 Dec 2026 | Meta ad visitors on US phones: 5 people, one voted twice **[Certain]** | 0 | 6 |

- Nine different cards, one vote each, so there is no single bad card to fix. **[Certain]**
- Five people is a small sample. But if half of visitors liked the readings, five out of five 👎 would happen only about 3% of the time.
- 4 of the 11 visitors who saw a reading still gave their email. They wanted the profile. **[Certain]**
- The votes are on `/admin/lab-signal`, but that page mixes our tests with real visitors.

## What happened to the people who tried it

Meta ad visitors, 16–24 Dec 2026 **[Certain]**:

| Step | People |
|---|---|
| Tapped through to the free Lab on `/apply` | 16 |
| Picked a card | 12 |
| Gave birth details (7 included the time) and saw the reading | 11 |
| Voted | 5 |
| Gave their email | 4 |
| **Opened their profile** | **0** |
| Booked | 0 |

## Why no profile opened

A new profile is meant to open straight away in the same tab. That needs a Vercel setting called `LAB_SESSION_SECRET`. If it is missing or under 32 characters, the site falls back to "Check your inbox" and logs nothing. **[Certain]**, from `lib/lab/session.ts` and `app/api/lab/gate/route.ts`.

The real app was run twice locally, against a stand-in database:

| | After "Create my free profile" | Server log |
|---|---|---|
| Without the setting | "Check your inbox" | No mention of the problem |
| With the setting | The profile opens at once | n/a |

Production recorded the first pattern for all four sign-ups, so the setting is very probably missing there. **[Likely]**: Vercel couldn't be checked from this session.

The October plan (`docs/superpowers/plans/2026-10-25-lab-instant-profile.md`) listed the setting. The deploy checklist in `SESSION_NOTES_astro_psyche_lab.md` did not.

## The flow

```mermaid
flowchart TD
  A1["/apply: out of my budget"] --> L
  A2["Homepage: Draw a Card button"] --> L
  A3["Menu: Free reading"] --> L
  A4["Instagram, Linktree, ManyChat"] --> L
  L["/lab: pick a card, add birth details"] --> R["Reading, then thumbs up or down"]
  R --> G["Email and consent"]
  G --> P["Lab profile opens in the same tab"]
  G -.->|"email with a link"| M["Way back in from any device"]
  M -.-> P
  P --> B["Book: calendar opens on the page"]
  B --> S["Pay on Stripe"]
  P --> W["Keep exploring: sessions, Gabriela, blog"]
  W --> H["Menu now says Your profile"]
  H --> P
```

| Step | What should happen | Today **[Certain]** |
|---|---|---|
| 1. Arrive | From `/apply`, the homepage's first button, the menu, or Gabs's Instagram, Linktree and ManyChat links | One link, about 11 screens down the phone homepage. "Draw a Card" scrolls to the paid sessions |
| 2. Draw | Pick one of six cards, add date and place of birth, and the time if known | Works |
| 3. Read | A short reading that uses their Sun, Moon and Rising, then 👍 or 👎 | Apart from the card, only the Moon changes the text. The Sun is in the headline and a label. Rising is never shown |
| 4. Create | Email and consent, then the profile opens in the same tab. The email is a spare key | Stops at "Check your inbox" |
| 5a. Book | The calendar opens on the page with their email filled in, then payment | Opens cal.com in a new tab, with no payment step |
| 5b. Not yet | "Keep exploring": sessions, Gabriela, blog | The page ends with "Delete my profile" |
| 6. Come back | The menu says "Your profile". On another device, or after 7 days, `/lab` offers "Email me my link" | No link anywhere. Use the first email, or start again |

## Where visitors will come from

Real sessions in the last 30 days: `/apply` 964, homepage 76 at most (21 on phones), `/lab` 15, blog about 5. **[Certain]**

| Door | Lab visitors a month **[Guessing]** |
|---|---|
| `/apply`, for people who say it's out of their budget | 10–25 |
| Homepage button, menu and invitation | 5–10 |
| Instagram bio, Linktree, ManyChat | Depends on how often Gabs posts it |

At December's rates (16 visitors gave 4 sign-ups and 5 voters), the first two doors give about 4–9 profiles a month. Website links alone will not bring a crowd.

The `/apply` number also depends on the Q1 Lab ads. The programme runs January to March, so when those ads stop, that door closes too.

## Rules for every session

- **No database change is needed.** Sources and lead event types are free-text columns. If a change turns out to be needed, stop and ask. Never write to production Supabase.
- Reads on production are `SELECT` only. Manual tests run on a local or dev Supabase.
- Touch only the files in the session's table.
- Before pushing: `npm run lint`, `npm test`, `npm run build`.
- The PR follows `.github/pull_request_template.md`, with every section filled in.
- Finish by adding lessons to `SESSION_NOTES_astro_psyche_lab.md`.

---

## Step 0: switch the profile on (Lewis, settings only)

1. **Vercel → the project → Settings → Environment Variables.** Look for `LAB_SESSION_SECRET` under Production.
   **Expected:** it is missing, or shorter than 32 characters. If it is there and long enough, stop: the diagnosis above is wrong, and the next step is the Vercel log for `/api/lab/gate`.
2. Add it. Generate a value with `openssl rand -base64 48`, and use a different one for Preview. Then redeploy, because a new setting only applies to new deployments. If a value exists but Vercel hides it, replace it rather than guess.
3. **Supabase → Authentication → email templates.** "Magic Link" and "Confirm signup" must both link to `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email&next=/lab/profile`.
4. **Supabase → Authentication → SMTP.** Custom SMTP is on.
5. **Vercel** also has `CRON_SECRET` and `MAILERLITE_LAB_GROUP_ID`. In MailerLite, the four sign-ups are in the "Lab Profiles" group.
6. Once 1–4 are right, send the four people a fresh sign-in link from Supabase (Authentication → Users). They agreed to their profile and monthly notes only, so no personal message from Gabs.

**Proof:** the next sign-up opens its profile within a minute (`lab_profile_opened` in `lead_events`, a read-only check). A test sign-up on the live site would show it sooner, but it writes to production, which `CLAUDE.md` rules out for manual tests. Lewis decides whether to make that one exception.

---

## Session 1: a reading that sounds like them, and failures we can see

**Prompt:** Build Session 1 of `docs/superpowers/plans/2027-01-01-lab-site-integration.md`. Touch only the files in its table. No SQL.

**Why:** with the same card and Moon, a Taurus and a Scorpio read the same text word for word. That dates from 11 Nov, when the Golden Dawn paragraph was cut (`cecb4a6`). Gabs's 12 finished Sun lines sat inside that paragraph and went with it. Every 👎 came after the cut. The audience changed at the same time, so this is a strong suspect, not proof. **[Likely]**

1. Bring back Gabs's Sun line and her "similar direction" / "different perspective" sentence, without the Golden Dawn text. Her wording is in `git show cecb4a6 -- content/lab/reading.ts`. The "overlap" version names the Golden Dawn, so Gabs needs to write one replacement sentence.
2. Show Rising in the report when a birth time was given.
3. After a 👎, ask "What was off?" with four one-tap answers: too general, not like me, hard to follow, something else. Save it as the analytics event `lab_reading_reason`.
4. Don't save votes from browsers marked `?internal=1`. Today that flag only stops analytics, so our tests count as votes.
5. Log an error when someone signs up and their profile can't open. Show "Profiles open straight away: on/off" and "Signed up / opened" on `/admin/lab-signal`.
6. Fix the link preview: `/og/lab.png` does not exist, and the description still says "three face-down" cards. There are six, face up.

| File | What changes |
|---|---|
| `content/lab/reading.ts` | Sun paragraph, rebuilt from Gabs's wording |
| `lib/lab/reading.ts` | Adds the Sun paragraph and the Rising row |
| `content/lab/ui.ts` | Rising label, "What was off?" copy, page description |
| `components/lab/ReadingFeedback.tsx` | The follow-up question; skips internal browsers |
| `lib/lab/session.ts` | A check for "can this site open profiles straight away?" |
| `app/api/lab/gate/route.ts` | Logs an error when it can't |
| `app/admin/lab-signal/page.tsx` | On/off line, and signed up / opened |
| `app/(public)/lab/page.tsx` | Removes the preview-image TODO |
| `public/og/lab.png` (new) | 1200×630 preview image |
| `lib/lab/__tests__/reading.test.ts`, `lib/lab/__tests__/session.test.ts`, `content/lab/__tests__/content.test.ts`, `app/api/lab/gate/route.test.ts`, `components/apply/__tests__/reading-props.test.ts` | Tests |
| `SESSION_NOTES_astro_psyche_lab.md` | Lessons |

**Watch out:** version B of `/apply` shows the same reading (`components/apply/LabMiniDraw.tsx`). Check the new lines against the ad-page wording rules.

**Test by hand**
1. On `/lab`, pick a card and enter 10 May 1990, 14:30, New York. Repeat with the same card and 19 November 1990, 14:30, New York. Both have the Moon in Sagittarius, but one Sun is Taurus and the other Scorpio. **Expected:** the text differs. Before this session it is word for word the same (checked in code on 1 Jan 2027).
2. Look at the Rising row. **Expected:** Virgo for the first date, Aries for the second. Leave the time blank and the row is gone.
3. Tap 👎. **Expected:** "What was off?" appears, and one tap answers it.
4. Failure case: remove `LAB_SESSION_SECRET` and sign up. **Expected:** "Check your inbox", an error in the server log, and "off" on `/admin/lab-signal`.
5. Regression: `/apply/us?v=b` still shows its reading, without the therapist line.

**Done when:** the steps above pass, and Gabs has approved the one new sentence.

---

## Session 2: book from the profile

**Prompt:** Build Session 2 of `docs/superpowers/plans/2027-01-01-lab-site-integration.md`. Touch only the files in its table. No SQL.

**Why:** every booking button on the profile opens cal.com in a new tab and never leads to payment. The homepage buttons already do both properly. A booking can only be matched to a profile if the person types the same email. **[Certain]**

1. Profile buttons open the same on-page calendar as the homepage, with the email filled in, then go to Stripe. The public layout already contains the payment step, so `/lab/profile` only has to use it.
2. Send the profile id with the booking, as `/apply` does with its lead id. Record `lab_booking_confirmed` when Cal confirms.
3. Keep the plain link as a fallback for services without a Cal event.

| File | What changes |
|---|---|
| `components/lab/BookingCta.tsx` | Opens the calendar on the page; keeps the click event |
| `components/booking/CalBookButton.tsx` | Accepts an email, extra data and a click handler |
| `lib/lab/offers.ts` | Also reads `payment_url` |
| `components/lab/OfferLadder.tsx` | Passes the email and profile id down |
| `app/(public)/lab/profile/ProfileContent.tsx` | Same |
| `app/(public)/lab/preview/page.tsx` | Admin preview: no email, no tracking |
| `content/lab/offers.ts` | Cosmic Quick Hit stays or goes (decision 3) |
| `content/lab/ui.ts` | "Booking opens in a new tab" is no longer true |
| `lib/lab/events.ts` | New event name |
| `lib/lab/booking.ts` (new) | Reads the profile id from the Cal message and records the booking |
| `app/api/webhooks/cal/route.ts` | Calls it; a failure never blocks the booking |
| `components/admin/leads/LeadDetails.tsx` | "Booked from the Lab" label on the lead page |
| `lib/lab/__tests__/offers.test.ts`, `lib/lab/__tests__/booking.test.ts` (new) | Tests |
| `SESSION_NOTES_astro_psyche_lab.md` | Lessons |

**Test by hand** (needs a Stripe test link and a Cal test event, which a cloud session can't reach)
1. Open a profile and tap "Book Astro Psyche Blend". **Expected:** the calendar opens on the page, with the email filled in.
2. Complete the booking. **Expected:** Stripe opens, and a `lab_booking_confirmed` event is saved for that lead.
3. Edge case: close the calendar without booking. **Expected:** you are still on the profile, and nothing goes to Stripe.
4. Regression: book from a homepage session card. **Expected:** it works as before.

**Done when:** one test booking goes from profile to paid and shows on `/admin/lab-signal`.

---

## Session 3: the way back, in both directions

**Prompt:** Build Session 3 of `docs/superpowers/plans/2027-01-01-lab-site-integration.md`. Touch only the files in its table. No SQL.

**Why:** the profile has no links into the site, and the site has no link to a saved profile. An expired email link says "Enter your email again", but the email box only appears after repeating the whole draw. **[Certain]**

1. End the profile with "Keep exploring": sessions, Meet Gabriela, blog.
2. Once a profile has been opened in a browser, the site menu shows "Your profile" there. A note in the browser's storage does this. It holds no personal data and is removed when the profile is deleted.
3. On `/lab`, returning visitors see "Your profile is saved. Open it." above the draw.
4. Add "Already have a profile? Email me my link" to `/lab`. Expired links and expired 7-day passes land there too. The reply is the same whether or not the email has a profile, so it reveals nothing.
5. Mention the browser note in the privacy text. That means a new consent version, which must also be added to `FOLLOW_UP_VERSIONS`. Otherwise Gabs loses permission to follow up new sign-ups.

| File | What changes |
|---|---|
| `app/(public)/lab/profile/ProfileContent.tsx` | "Keep exploring"; remembers the profile |
| `components/lab/RememberProfile.tsx` (new) | Saves the browser note |
| `components/lab/DeleteProfile.tsx` | Clears it |
| `components/SiteHeader.tsx` | "Your profile" link, desktop and phone |
| `components/lab/LabDraw.tsx` | Saved-profile line; the link form |
| `components/lab/EmailMyLink.tsx` (new) | The form |
| `app/api/lab/link/route.ts` (new), `app/api/lab/link/route.test.ts` (new) | Sends the link, with a limit per visitor |
| `lib/lab/rateLimit.ts` | The limit |
| `lib/lab/validate.ts` | Shares its email check with the new form |
| `app/(public)/lab/page.tsx`, `app/(public)/lab/profile/page.tsx` | Expired visitors land on the form |
| `content/lab/ui.ts`, `content/lab/privacy.ts` | Copy, privacy line, consent version |
| `content/lab/__tests__/content.test.ts`, `lib/lab/__tests__/validate.test.ts`, `lib/apply/__tests__/leadDetails.test.ts` | Tests |
| `SESSION_NOTES_astro_psyche_lab.md` | Lessons |

**Test by hand**
1. Create a profile, then open the homepage. **Expected:** the menu shows "Your profile", and it opens the profile.
2. Scroll to the end of the profile. **Expected:** links to sessions, Gabriela and the blog.
3. In a private window, open `/lab` and ask for the link with that email. **Expected:** the email arrives and opens the same profile.
4. Edge case: ask with an email that has no profile. **Expected:** the same message, and no email sent.
5. Regression: delete the profile. **Expected:** "Your profile" disappears from the menu.

**Done when:** a visitor can go from profile to site and back without using the browser's back button.

---

## Session 4: open the doors

**Prompt:** Build Session 4 of `docs/superpowers/plans/2027-01-01-lab-site-integration.md`. Touch only the files in its table. No SQL.

**Why:** 8 of 140 homepage visits since 24 Oct tapped "Draw a Card", and 1 tapped the Lab invitation. 43 saw the newsletter strip and nobody signed up through it. On `/apply`, 16 of the 18 people who said "not now" took the free Lab when it was offered. **[Certain]**

Open them in this order, a few days apart, to see which one brings people:

1. **Gabs's own links, no code, right after Session 1.** Linktree and Instagram bio: `https://www.theastropsychelab.com/lab?src=bio`. ManyChat: `https://www.theastropsychelab.com/lab?src=manychat`. Both tags already work.
2. **Homepage and menu.** "Draw a Card" opens the Lab. The Lab invitation takes the newsletter strip's place, moving from screen 11 to screen 4 on a phone. The full newsletter form lower down stays. The menu and footer get "Free reading", because "Lab" also means the paid Q1 Lab.
3. **`/apply`, from 8 Jan.** After "out of my budget", keep "See all sessions" as the main button, and add "Or start with a free reading" under it.

| File | What changes |
|---|---|
| `components/Hero.tsx` | "Draw a Card" opens `/lab?src=home` |
| `app/(public)/page.tsx` | Lab invitation replaces the newsletter strip |
| `components/LeadCaptureInline.tsx` | Removed if nothing else uses it |
| `components/lab/LabTeaser.tsx` | Adds the source tag |
| `lib/analytics/constants.ts` | Section order follows the new layout; section numbers stay |
| `components/SiteHeader.tsx`, `components/SiteFooter.tsx` | "Free reading" link |
| `lib/lab/validate.ts` | New source tags: `home`, `nav` |
| `components/TarotDeck.tsx`, `lib/booking.ts` | The Fool card leads to the Lab, only if Cosmic Quick Hit is retired (decision 3) |
| `content/apply/landing.ts`, `components/apply/ApplicationForm.tsx` | The second link. Reuse the `not_now_lab` label, which the admin report still knows |
| `lib/lab/__tests__/validate.test.ts`, `lib/apply/__tests__/journeys.test.ts` | Tests |
| `SESSION_NOTES_astro_psyche_lab.md` | Lessons |

**Test by hand**
1. On a phone, open the homepage and tap "Draw a Card". **Expected:** the Lab opens, ready to draw.
2. Open the menu. **Expected:** "Free reading", or "Your profile" if this browser has one.
3. On `/apply/us`, answer "It's out of my budget". **Expected:** "See all sessions" first, the free reading under it.
4. Edge case: sign up from each door. **Expected:** the profile's `src` shows which door it was.
5. Regression: the paid session cards on the homepage still flip and still book.

**Done when:** each door shows up as its own source in the data.

---

## How we'll know it works

| Measure | Now | Good enough to send more people |
|---|---|---|
| Sign-ups that open their profile | 0 of 4 | 9 of 10 |
| 👍 among real votes | 0 of 6 | 5 of the next 10 |
| Readings that become sign-ups | 4 of 11 | No worse than now |
| Booking clicks from a profile | 0 | Any, then bookings matched by profile id |

If fewer than 5 of the next 10 votes are 👍, stop opening doors and take the "What was off?" answers to Gabs.

## Decisions for Lewis

1. **Bring Gabs's Sun lines back into the instant reading?** Recommended: yes, without the Golden Dawn text.
2. **Let `/apply` offer the Lab again from 8 Jan, under "See all sessions"?** Recommended: yes. Since the change on 25 Dec, 5 people went on to the sessions list, 1 clicked a booking button and none booked.
3. **Is Cosmic Quick Hit (€25) still on sale?** The homepage sells it through a live Stripe link, but it is no longer in the services table. If it's retired, The Fool card can lead to the Lab. If not, it belongs back in the table so the profile can offer it.
4. **When do the Q1 Lab ads stop?** That decides how long `/apply` can feed the Lab.

## Risks

- **Small numbers.** 16 visitors and 9 votes give a direction, not a result.
- **The homepage's first button currently leads to the paid sessions.** 14 of 140 homepage visits clicked a booking button. If `booking_click` falls after Session 4, put the button back.
- **Links in Instagram.** The email link opens in a different browser from Instagram's own. That is why opening the profile straight away matters, and why Step 0 comes first.
- **Ads straight to `/lab`.** The classic art for The Star, The Lovers, The Devil and The World shows nudity, which Meta may reject. Not part of this plan.

## Not in this plan

- The Lab in Spanish.
- A 6-digit email code instead of a link.
- Ads straight to `/lab`.
- A "You're booked" page that invites clients to make a Lab profile before their session. Worth considering next: they already have a reason to share their birth details.

## Where the numbers come from

Read-only queries on production, 1 Jan 2027: `lab_reading_feedback`, `lab_profiles`, `lead_events`, `analytics_events` and `analytics_sessions` (joined on `session_key`). Bots are excluded. Homepage and 30-day figures also leave out visits from GitHub or Vercel and visits with no country. No names, emails or birth details were read.
