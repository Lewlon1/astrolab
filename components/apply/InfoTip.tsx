"use client";

// Info button with a tooltip. Opens on hover, and on tap or click so it works on phones.
// Closes on a second tap, a tap elsewhere, Escape, or when focus moves away.
// The bubble fills the width of the nearest `relative` parent, so it never runs off a small screen.
import { useEffect, useId, useRef, useState } from "react";
import type { Tip } from "@/content/apply/application";
import { FOCUS, cx } from "@/components/lab/classes";

export default function InfoTip({ tip }: { tip: Tip }) {
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setHovered(false);
      setPinned(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span
      ref={ref}
      className="inline-flex"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-label={tip.buttonLabel}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setPinned((p) => !p)}
        onBlur={() => setPinned(false)}
        className={cx(
          "-m-2 inline-flex cursor-pointer border-0 bg-transparent p-2",
          FOCUS,
          "focus-visible:outline-coral2",
        )}
      >
        <span
          aria-hidden="true"
          className="inline-flex h-5 w-5 items-center justify-center rounded-full border-[1.5px] border-midBrown font-dm-mono text-[12px] leading-none text-midBrown"
        >
          i
        </span>
      </button>
      {open && (
        // pb-2 (not a margin) bridges the gap, so the pointer can move onto the bubble.
        <span className="absolute bottom-full left-0 right-0 z-10 pb-2">
          <span
            id={id}
            role="tooltip"
            className="block rounded-[10px] bg-deepBrown px-4 py-3 text-[14px] leading-[1.5] text-cream2 shadow-lg"
          >
            {tip.text}
          </span>
        </span>
      )}
    </span>
  );
}
