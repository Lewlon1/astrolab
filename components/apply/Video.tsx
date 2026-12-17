"use client";

// The page video, right under the booking quiz. It starts muted; its captions are burned in
// (most ad clicks arrive with the sound off). While no video file is set in content/apply/landing.ts
// it is hidden, except in QA mode, where a labelled box shows where it will sit.
import { useRef, useState } from "react";
import { VIDEO } from "@/content/apply/landing";
import { milestonesPassed, playedBetween, visiblePx } from "@/lib/apply/dropoff";
import { useLp } from "./LpContext";

// 4:5, as delivered. Width capped so the height stays at or under half the screen and
// the booking quiz follows soon after.
const FRAME = "relative mx-auto aspect-[4/5] w-full max-w-[min(420px,40svh)] overflow-hidden rounded-[14px] bg-deepBrown";

export default function Video() {
  const { qa, lpTrack, progress } = useLp();
  const played = useRef(false);
  const lastTime = useRef(0);
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  // It autoplays, so "played" doesn't mean watched: count only seconds played with at least half
  // the frame on screen. A replay can't push it past 100%.
  const onTimeUpdate = (v: HTMLVideoElement) => {
    const seconds = playedBetween(lastTime.current, v.currentTime);
    lastTime.current = v.currentTime;
    if (!seconds || !v.duration || document.visibilityState !== "visible") return;
    const box = v.getBoundingClientRect();
    if (visiblePx(box, window.innerHeight) < box.height / 2) return;
    const p = progress.current;
    const before = p.videoPct;
    p.videoSeconds = Math.min(v.duration, p.videoSeconds + seconds);
    p.videoPct = (p.videoSeconds / v.duration) * 100;
    for (const pct of milestonesPassed(before, p.videoPct)) lpTrack("lp_video_progress", { pct, sound: !v.muted });
  };

  if (!VIDEO.src) {
    if (!qa) return null;
    return (
      <div className={FRAME} role="img" aria-label={VIDEO.placeholder}>
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center font-dm-mono text-[12px] uppercase tracking-[0.1em] text-cream2">
          {VIDEO.placeholder}
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-deepBrown/70 px-3 py-1 font-dm-mono text-[11px] text-cream2">
          {VIDEO.label} · {VIDEO.length}
        </span>
      </div>
    );
  }

  return (
    <figure className="m-0 flex flex-col items-center gap-2">
      <div className={FRAME}>
        {/* No native controls: their bar covers the burned-in captions at the bottom of the frame.
            Tap the video to pause or play; the button at the top turns the sound on. */}
        <video
          ref={ref}
          className="h-full w-full cursor-pointer object-cover"
          src={VIDEO.src}
          poster={VIDEO.poster}
          muted
          autoPlay
          playsInline
          preload="metadata"
          onClick={(e) => (e.currentTarget.paused ? e.currentTarget.play() : e.currentTarget.pause())}
          onPlay={() => {
            setPaused(false);
            if (played.current) return;
            played.current = true;
            lpTrack("lp_video_played");
          }}
          onTimeUpdate={(e) => onTimeUpdate(e.currentTarget)}
          onPause={() => setPaused(true)}
          onEnded={() => lpTrack("lp_video_completed")}
        >
          {VIDEO.captions && <track kind="captions" src={VIDEO.captions} srcLang="en" label="English" default />}
        </video>
        <button
          type="button"
          onClick={() => {
            const v = ref.current;
            if (!v) return;
            v.muted = !v.muted;
            setMuted(v.muted);
            if (!v.muted) {
              if (v.ended) v.currentTime = 0;
              void v.play();
              progress.current.videoSound = true;
              lpTrack("lp_video_unmuted");
            }
          }}
          aria-pressed={!muted}
          className="absolute right-3 top-3 rounded-full bg-deepBrown/75 px-3 py-[6px] font-dm-mono text-[12px] uppercase tracking-[0.08em] text-cream2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream2"
        >
          {muted ? VIDEO.unmute : VIDEO.mute}
        </button>
        {paused && (
          <button
            type="button"
            onClick={() => void ref.current?.play()}
            aria-label={VIDEO.play}
            className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-deepBrown/75 text-[22px] text-cream2"
          >
            <span aria-hidden="true">▶</span>
          </button>
        )}
      </div>
      <figcaption className="text-[14px] italic text-midBrown">
        {VIDEO.label} · {VIDEO.length} · {VIDEO.caption}
      </figcaption>
    </figure>
  );
}
