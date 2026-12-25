-- lp_dropoff_report_v1.sql — where people leave the /apply page (page A, experiment lp_r1)
--
-- SELECT-ONLY. Run by hand in the Supabase SQL editor. Changes nothing.
-- Excludes QA visits (?v=) and bot sessions. Only counts visits made after section
-- tracking went live. One visitor = one analytics session, as in lp_report_v1.sql.
--
-- How to read it. Three parts, in one table:
--   1 sections  visitors    = saw at least half of the section (or half a screen of it)
--               avg_seconds = average time it was on screen, for those who saw it
--               left_here   = it filled most of the screen when they left for the last time,
--                             and they had not sent the application
--               left_here_pct = left_here as a share of the visitors who saw it
--   2 video     visitors grouped by how much they watched with the video on screen. It autoplays
--               muted, so compare sound_on too.
--               left_here   = left without applying while the video filled most of the screen
--               went_past   = saw any section below the video
--               "Watch, then leave" = a high left_here_pct in the 75%+ rows.
--   3 form      visitors who started the form and did not send it, by the step they were on.
--               Since the price-choice deploy (see the 24 Dec 2026 session notes): 'email' also
--               asks for a first name, 'april' also asks what keeps repeating ('repeats' only
--               appears for older visits), and 'not_now' means "It's out of my budget".
-- started_form and applied count those visitors at any point in the visit: the form sits
-- above the video, so some will have started before watching.
--
-- "Left" includes switching tab or app and not coming back. Read nothing into small rows.

WITH
period AS (
  SELECT now() - interval '30 days' AS from_ts   -- change the window here
),
ev AS (
  SELECT e.session_key, e.event_name, e.props, e.occurred_at
    FROM analytics_events e
    LEFT JOIN analytics_sessions s ON s.session_key = e.session_key
   WHERE e.event_name IN ('lp_section_viewed', 'lp_section_dwell', 'lp_leave',
                          'lp_video_unmuted', 'lp_application_started', 'lp_application_submitted')
     AND e.occurred_at >= (SELECT from_ts FROM period)
     AND e.props->>'experiment_id' = 'lp_r1'
     AND e.props->>'lp_variant' = 'a'
     AND COALESCE((e.props->>'qa')::boolean, false) = false
     AND COALESCE(s.is_bot, false) = false
),
section_names (sort, name, label) AS (
  VALUES (0, 'hero', 'Headline'), (1, 'booking_form', 'Booking form'), (2, 'video', 'Video'),
         (3, 'call_steps', 'What happens on the call'), (4, 'offer', 'What the Q1 Lab includes'),
         (5, 'testimonials', 'Testimonials'), (6, 'bio', 'Gabriela''s bio'), (7, 'faq', 'FAQ'),
         (8, 'final_cta', 'Closing call to action')
),
seen AS (
  SELECT DISTINCT session_key, props->>'section' AS name FROM ev WHERE event_name = 'lp_section_viewed'
),
dwell AS (
  SELECT session_key, props->>'section' AS name, sum((props->>'ms')::numeric) / 1000 AS seconds
    FROM ev WHERE event_name = 'lp_section_dwell' GROUP BY 1, 2
),
last_leave AS (
  SELECT DISTINCT ON (session_key) session_key, props
    FROM ev WHERE event_name = 'lp_leave'
   ORDER BY session_key, occurred_at DESC
),
watched AS (   -- most watched in any page load of the visit
  SELECT session_key, max((props->>'video_pct')::numeric) AS pct
    FROM ev WHERE event_name = 'lp_leave' GROUP BY 1
),
visitors AS (
  SELECT k.session_key,
         l.props->>'section'    AS left_at,
         l.props->>'form_step'  AS form_step,
         COALESCE(w.pct, 0)     AS video_pct,
         (l.session_key IS NOT NULL) AS has_leave,
         EXISTS (SELECT 1 FROM ev WHERE ev.session_key = k.session_key AND event_name = 'lp_application_submitted') AS applied,
         EXISTS (SELECT 1 FROM ev WHERE ev.session_key = k.session_key AND event_name = 'lp_application_started')   AS started,
         EXISTS (SELECT 1 FROM ev WHERE ev.session_key = k.session_key AND event_name = 'lp_video_unmuted')         AS sound_on,
         EXISTS (SELECT 1 FROM seen WHERE seen.session_key = k.session_key AND seen.name = 'video')                 AS saw_video,
         EXISTS (SELECT 1 FROM seen JOIN section_names n USING (name)
                  WHERE seen.session_key = k.session_key AND n.sort > 2)                                            AS went_past
    FROM (SELECT DISTINCT session_key FROM seen) k
    LEFT JOIN last_leave l USING (session_key)
    LEFT JOIN watched w USING (session_key)
),
total AS (SELECT count(*) AS n FROM visitors),

sections AS (
  SELECT '1 sections' AS part, n.sort, n.label AS item,
         count(v.session_key) AS visitors,
         round(avg(COALESCE(d.seconds, 0)) FILTER (WHERE v.session_key IS NOT NULL), 1) AS avg_seconds,
         count(*) FILTER (WHERE v.left_at = n.name AND NOT v.applied) AS left_here,
         count(*) FILTER (WHERE v.sound_on)  AS sound_on,
         count(*) FILTER (WHERE v.went_past) AS went_past,
         count(*) FILTER (WHERE v.started)   AS started_form,
         count(*) FILTER (WHERE v.applied)   AS applied
    FROM section_names n
    LEFT JOIN seen s  ON s.name = n.name
    LEFT JOIN visitors v ON v.session_key = s.session_key
    LEFT JOIN dwell d ON d.session_key = s.session_key AND d.name = n.name
   GROUP BY n.sort, n.label
),
video AS (
  SELECT '2 video' AS part, b.sort, b.item,
         count(*) AS visitors,
         NULL::numeric AS avg_seconds,
         count(*) FILTER (WHERE v.left_at = 'video' AND NOT v.applied) AS left_here,
         count(*) FILTER (WHERE v.sound_on)  AS sound_on,
         count(*) FILTER (WHERE v.went_past) AS went_past,
         count(*) FILTER (WHERE v.started)   AS started_form,
         count(*) FILTER (WHERE v.applied)   AS applied
    FROM visitors v
    CROSS JOIN LATERAL (
      SELECT CASE WHEN NOT v.saw_video AND v.video_pct = 0 THEN 0 WHEN NOT v.has_leave THEN 6
                  WHEN v.video_pct < 25 THEN 1 WHEN v.video_pct < 50 THEN 2
                  WHEN v.video_pct < 75 THEN 3 WHEN v.video_pct < 95 THEN 4 ELSE 5 END AS sort
    ) x
    JOIN (VALUES (0, 'Never reached the video'), (1, 'Watched under 25%'), (2, 'Watched 25-49%'),
                 (3, 'Watched 50-74%'), (4, 'Watched 75-94%'), (5, 'Watched to the end (95%+)'),
                 (6, 'Saw it, amount unknown')) AS b (sort, item) ON b.sort = x.sort
   GROUP BY b.sort, b.item
),
form AS (
  SELECT '3 form' AS part,
         COALESCE(array_position(ARRAY['fit','email','april','repeats','budget','not_now','birth','calendar'], v.form_step), 99) AS sort,
         'Stopped at: ' || COALESCE(v.form_step, 'unknown') AS item,
         count(*) AS visitors,
         NULL::numeric AS avg_seconds,
         count(*) AS left_here,
         count(*) FILTER (WHERE v.sound_on)  AS sound_on,
         count(*) FILTER (WHERE v.went_past) AS went_past,
         count(*) AS started_form,
         0::bigint AS applied
    FROM visitors v
   WHERE v.started AND NOT v.applied
   GROUP BY v.form_step
)
SELECT r.part, r.item, r.visitors,
       round(100.0 * r.visitors / NULLIF(t.n, 0), 1)          AS pct_of_all_visitors,
       r.avg_seconds, r.left_here,
       round(100.0 * r.left_here / NULLIF(r.visitors, 0), 1)  AS left_here_pct,
       r.sound_on, r.went_past, r.started_form, r.applied
  FROM (SELECT * FROM sections UNION ALL SELECT * FROM video UNION ALL SELECT * FROM form) r
 CROSS JOIN total t
 ORDER BY r.part, r.sort;
