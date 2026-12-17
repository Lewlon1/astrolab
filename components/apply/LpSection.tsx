"use client";

// Drop-off tracking for /apply. LpSection records which sections are seen and for how long;
// LpLeave records what was on screen when the visitor went away. These are lp_* events
// (not section_view), so they stay out of the homepage numbers in /admin/analytics.
// Readout: supabase/sql/lp_dropoff_report_v1.sql.
import { useCallback, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import TrackSection from "@/components/analytics/TrackSection";
import { flush } from "@/lib/analytics/track";
import { LP_SECTIONS, furthestOf, leftAt, type LpSectionName } from "@/lib/apply/dropoff";
import { useLp } from "./LpContext";

export function LpSection({ name, children }: { name: LpSectionName; children: ReactNode }) {
  const { lpTrack, progress } = useLp();
  const index = LP_SECTIONS.indexOf(name);
  const onView = useCallback(() => {
    progress.current.furthest = furthestOf(progress.current.furthest, name);
    lpTrack("lp_section_viewed", { section: name, order_index: index });
  }, [lpTrack, progress, name, index]);
  const onDwell = useCallback(
    (ms: number) => lpTrack("lp_section_dwell", { section: name, order_index: index, ms: Math.round(ms) }),
    [lpTrack, name, index],
  );
  return (
    <TrackSection name={name} index={index} onView={onView} onDwell={onDwell}>
      {children}
    </TrackSection>
  );
}

/**
 * Sends lp_leave each time the page is hidden, closed or navigated away from. Someone who comes
 * back sends another later, so the readout uses the last one per visit.
 */
export function LpLeave() {
  const { lpTrack, progress } = useLp();
  /** Time the page has been on screen, in ms, and when the current stretch began (0 = hidden). */
  const activeMs = useRef(0);
  const shownAt = useRef(0);
  const sentWhileHidden = useRef(false);

  // LpLeave is the page's last child, so these listeners run after every section has banked its
  // time: one flush sends the lot.
  useEffect(() => {
    if (document.visibilityState === "visible") shownAt.current = Date.now();
    const send = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", send);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", send);
      window.removeEventListener("pagehide", flush);
    };
  }, []);

  // Layout effect: its cleanup runs while the sections are still in the document.
  useLayoutEffect(() => {
    const leave = () => {
      if (sentWhileHidden.current) return; // hidden, then closed: one leave, not two
      sentWhileHidden.current = true;
      if (shownAt.current) activeMs.current += Date.now() - shownAt.current;
      shownAt.current = 0;
      const boxes = Array.from(document.querySelectorAll<HTMLElement>("[data-track-section]")).map((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return { name: el.dataset.trackSection ?? "", top, bottom };
      });
      const p = progress.current;
      lpTrack("lp_leave", {
        section: leftAt(boxes, window.innerHeight, p.formStarted),
        furthest_section: p.furthest,
        form_step: p.formStep,
        form_started: p.formStarted,
        video_seconds: Math.round(p.videoSeconds),
        video_pct: Math.round(p.videoPct),
        video_sound: p.videoSound,
        active_seconds: Math.round(activeMs.current / 1000),
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") leave();
      else resume();
    };
    // Also runs when the page is restored from the back/forward cache.
    const resume = () => {
      sentWhileHidden.current = false;
      if (!shownAt.current) shownAt.current = Date.now();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leave);
    window.addEventListener("pageshow", resume);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("pageshow", resume);
      if (shownAt.current) leave();
      sentWhileHidden.current = false;
    };
  }, [lpTrack, progress]);

  return null;
}
