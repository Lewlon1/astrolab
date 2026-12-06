"use client";

// Phones only: once the booking quiz has scrolled up out of view, a bar at the bottom
// takes the visitor back to it. Hidden while the quiz is on screen.
import { useEffect, useState } from "react";
import { STICKY } from "@/content/apply/landing";
import { BTN_LIGHT, cx } from "@/components/lab/classes";
import { useLp } from "./LpContext";

export default function StickyCta() {
  const { lpTrack } = useLp();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const target = document.getElementById("apply");
    if (!target || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setOn(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(target);
    return () => io.disconnect();
  }, []);

  if (!on) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cardBorder bg-cream2 px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-[10px] sm:hidden">
      <a href="#apply" className={cx(BTN_LIGHT, "w-full no-underline")} onClick={() => lpTrack("lp_cta_clicked", { placement: "sticky" })}>
        {STICKY.cta}
      </a>
    </div>
  );
}
