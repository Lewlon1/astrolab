"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { trackSectionView, trackSectionDwell } from "@/lib/analytics/track";
import { MIN_DWELL_MS } from "@/lib/analytics/constants";
import {
  isSectionVisible,
  VISIBILITY_THRESHOLDS,
} from "@/lib/analytics/visibility";

/**
 * Wraps a landing-page section and measures how long it is actually read.
 *
 * - Fires `section_view` once, the first time half the section — or half the
 *   viewport, for sections taller than the viewport — is visible.
 * - Accumulates dwell time only while the section is on-screen AND the tab is
 *   foregrounded, emitting `section_dwell` (summed server-side) on each exit /
 *   tab-hide / unmount. Sub-`MIN_DWELL_MS` glimpses are ignored.
 *
 * `onView` / `onDwell` replace those two events with the caller's own (the /apply page
 * does this). Pass stable callbacks: a new function restarts the observer.
 *
 * It is a client component but renders server-component children untouched, so
 * sections can be wrapped in page.tsx without editing each section file.
 */
export default function TrackSection({
  name,
  index,
  children,
  onView,
  onDwell,
}: {
  name: string;
  index: number;
  children: ReactNode;
  onView?: () => void;
  onDwell?: (ms: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Outside the effect, so a restarted observer never counts the same section twice.
  const viewed = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const st = {
      intersecting: false,
      timing: false,
      enteredAt: 0,
      accumulated: 0,
    };

    const pause = () => {
      if (st.timing) {
        st.accumulated += Date.now() - st.enteredAt;
        st.timing = false;
      }
    };
    const resume = () => {
      if (
        !st.timing &&
        st.intersecting &&
        document.visibilityState === "visible"
      ) {
        st.timing = true;
        st.enteredAt = Date.now();
      }
    };
    const emit = () => {
      pause();
      if (st.accumulated >= MIN_DWELL_MS) {
        if (onDwell) onDwell(st.accumulated);
        else trackSectionDwell(name, st.accumulated, index);
      }
      st.accumulated = 0;
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const isVisible =
            entry.isIntersecting &&
            isSectionVisible({
              intersectionHeight: entry.intersectionRect.height,
              targetHeight: entry.boundingClientRect.height,
              viewportHeight:
                entry.rootBounds?.height ?? window.innerHeight,
            });
          st.intersecting = isVisible;
          if (isVisible) {
            if (!viewed.current) {
              viewed.current = true;
              if (onView) onView();
              else trackSectionView(name, index);
            }
            resume();
          } else {
            emit(); // left the viewport — bank this visit's dwell
          }
        }
      },
      { threshold: VISIBILITY_THRESHOLDS }
    );
    io.observe(el);

    const onVisibility = () => {
      // A hide can turn into a close we never hear about (mobile/new-tab), so
      // bank this visit's dwell now instead of only pausing. Re-entry resumes a
      // fresh visit; section_dwell is summed per visit server-side.
      if (document.visibilityState === "hidden") emit();
      else resume();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", emit);

    return () => {
      emit();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", emit);
    };
  }, [name, index, onView, onDwell]);

  return (
    <div ref={ref} data-track-section={name}>
      {children}
    </div>
  );
}
