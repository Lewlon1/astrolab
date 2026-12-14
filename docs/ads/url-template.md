# Meta ad URLs for the landing page (lp_r1)

Every ad points to one page: **`/apply/us`**, the US (`$`) landing page. All ads show the same headline ("Welcome to the Lab. Where astrology and psychology meet."), whatever the ad says.

## The URL

Paste this as each ad's **Website URL** in Meta Ads Manager, changing only the `c=` tag:

```
https://www.theastropsychelab.com/apply/us?c=c1&utm_source=meta&utm_medium=paid_social&utm_campaign=lp_r1&utm_content={{ad.name}}
```

- **Use `www.`**: the bare domain redirects, which adds a hop on every click.
- **`c=`** labels the ad's creative angle for reporting (`c1`–`c5`, or leave it out). It no longer changes the page; it only shows up in the readout, so you can compare angles.
- **`{{ad.name}}`** is a Meta dynamic parameter: Meta replaces it with the ad's name. Name ads clearly (for example `c2_static_v1`).
- **Never put `v=` in an ad URL.** `?v=a` / `?v=b` are for QA only: they mark the visit `qa=true`, and the readout drops it.

## Campaign settings

- **Location: United States, "People living in this location".** Meta's default, "People living in or recently in this location", also reaches tourists. Advantage+ audience can widen who sees the ad, but it keeps location as a hard limit.
- **One ad set.** There is one page and one market, so there's nothing to split by ad set.
- **Optimise for `Lead`**, which now means a **booked discovery call** (changed 14 Dec 2026). The email given in the booking form sends `CompleteRegistration` instead. Booked calls are rarer than emails, so the ad set may stay in "Learning limited" for a while.
- **Don't edit live ads.** Editing resets learning and mixes two versions under one name. Duplicate the ad instead, and give the copy a new name.

## What Meta sees

| Event | When | Sent from |
|---|---|---|
| `PageView` | Every page | Browser |
| `CompleteRegistration` | Email given: booking form step 2 (`lp_email`), newsletter (`newsletter`), Lab Draw (`lab_draw`) | Browser |
| `Lead` | Discovery call booked in the calendar on `/apply` (`q1_lab_discovery_call`, event ID `lead_<leadId>`) | Browser **and** server (Conversions API, same event ID, so Meta counts it once) |
| `Schedule` | Same booking (event ID `schedule_<leadId>`) | Browser **and** server (Conversions API, same event ID, so Meta counts it once) |

- **Only `theastropsychelab.com` and `www.theastropsychelab.com` load the pixel.** Vercel preview deployments and localhost send nothing, and a booking made there doesn't let the server send `Schedule` either. To test events, use production with Test Events.
- Lead and Schedule each fire once per lead per browser session, even if the page re-renders or the visitor goes back.

- **US visitors** have the pixel on by default, with no cookie banner. They can turn it off from "Cookie Settings" in the footer. Browsers that send Global Privacy Control still get the banner.
- **Visitors from anywhere else** (travellers, shared links, VPNs) get the opt-in banner. They can still book, but Meta sees their events only if they tap "Sounds good".
- **Server-side `Lead` and `Schedule`** come from the Cal webhook when the visitor books (`BOOKING_REQUESTED` or `BOOKING_CREATED`, once per booking). They need `META_CAPI_ACCESS_TOKEN` and `META_PIXEL_ID` (falls back to `NEXT_PUBLIC_META_PIXEL_ID`) in Vercel. They're sent only if the visitor had marketing consent on the production site, with hashed email and lead ID (`external_id`), `fbp`, `fbc`, and the visitor's IP and user agent (captured by `/api/apply` and carried in the Cal booking metadata).

## Checking before launch

1. Open the URL in a private window. Check the headline above and that the price is in dollars.
2. In Events Manager → **Test Events**, open the page and give an email: `PageView` and `CompleteRegistration` should arrive. Book a test call (cancel it afterwards): `Lead` and `Schedule` should each arrive once, with event IDs.
3. To see the server-side `Schedule` in Test Events, set `META_CAPI_TEST_EVENT_CODE` in Vercel to the code shown there. **Remove it before the ads go live**, or real bookings will only count as test events.
4. To check variant B (off unless `LP_SPLIT=on`), add `&v=b`. That browser is then flagged as QA for 30 days; clear the `lp_v` and `lp_qa` cookies to reset it.

The UK page (`/apply/uk`, `£`) still works, but no ads point to it.
