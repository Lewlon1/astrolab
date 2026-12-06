"use client";

// The page video, right under the headline. It starts muted with captions (most ad
// clicks arrive with the sound off). While no video file is set in content/apply/landing.ts
// it is hidden, except in QA mode, where a labelled box shows where it will sit.
import { useRef } from "react";
import { VIDEO } from "@/content/apply/landing";
import { useLp } from "./LpContext";

// Vertical (9:16), filmed like the ads. Height capped at 42% of the screen so the booking quiz
// starts just below the first phone screen; the video's last beat points down to it.
const FRAME = "relative mx-auto aspect-[9/16] h-[min(42svh,560px)] max-w-full overflow-hidden rounded-[14px] bg-deepBrown";

export default function Video() {
  const { qa, lpTrack } = useLp();
  const played = useRef(false);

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
        <video
          className="h-full w-full object-cover"
          src={VIDEO.src}
          poster={VIDEO.poster}
          controls
          muted
          autoPlay
          playsInline
          preload="metadata"
          onPlay={() => {
            if (played.current) return;
            played.current = true;
            lpTrack("lp_video_played");
          }}
          onEnded={() => lpTrack("lp_video_completed")}
        >
          {VIDEO.captions && <track kind="captions" src={VIDEO.captions} srcLang="en" label="English" default />}
        </video>
      </div>
      <figcaption className="text-[14px] italic text-midBrown">
        {VIDEO.label} · {VIDEO.length} · {VIDEO.caption}
      </figcaption>
    </figure>
  );
}
