"use client";

// Phones only: once the booking quiz has scrolled up out of view, a bar at the bottom
// takes the visitor back to it. Hidden while the quiz is on screen, and while the footer
// is, so it never covers "Cookie Settings" (how US visitors opt out of the pixel).
import { useEffect, useState } from "react";
import { STICKY } from "@/content/apply/landing";
import { BTN_LIGHT, cx } from "@/components/lab/classes";
import { useLp } from "./LpContext";

export default function StickyCta() {
  const { lpTrack } = useLp();
  const [quizAbove, setQuizAbove] = useState(false);
  const [footerShown, setFooterShown] = useState(false);

  useEffect(() => {
    const target = document.getElementById("apply");
    if (!target || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setQuizAbove(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(target);
    const footer = document.querySelector("footer");
    const fo = new IntersectionObserver(([e]) => setFooterShown(e.isIntersecting));
    if (footer) fo.observe(footer);
    return () => {
      io.disconnect();
      fo.disconnect();
    };
  }, []);

  if (!quizAbove || footerShown) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cardBorder bg-cream2 px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-[10px] sm:hidden">
      <a href="#apply" className={cx(BTN_LIGHT, "w-full no-underline")} onClick={() => lpTrack("lp_cta_clicked", { placement: "sticky" })}>
        {STICKY.cta}
      </a>
    </div>
  );
}
