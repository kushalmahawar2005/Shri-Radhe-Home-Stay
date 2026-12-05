"use client";

import { useEffect, useRef } from "react";
import { animate } from "framer-motion";
import { cn } from "@/lib/utils";
import type { RevealPhase } from "@/lib/use-reveal-phase";

/**
 * Counts up to `value` when `phase` turns "shown". The final number is in the
 * server HTML and reserves the width, so the text never shifts what is
 * around it; frames are written straight to the DOM instead of re-rendering.
 */
export function CountUp({
  value,
  format,
  phase,
  className,
}: {
  value: number;
  format: (n: number) => string;
  phase: RevealPhase;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = format(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (phase === "static") {
      el.textContent = final;
      return;
    }
    if (phase === "hidden") {
      el.textContent = format(0);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      // One decimal while counting, so the digits do not flicker.
      onUpdate: (v) => {
        el.textContent = (Math.round(v * 10) / 10).toFixed(1);
      },
      onComplete: () => {
        el.textContent = final;
      },
    });
    return () => controls.stop();
  }, [phase, value, final, format]);

  return (
    <span className={cn("inline-grid tabular-nums", className)}>
      <span className="sr-only">{final}</span>
      <span className="invisible col-start-1 row-start-1" aria-hidden="true">
        {final}
      </span>
      <span ref={ref} className="col-start-1 row-start-1 text-center" aria-hidden="true">
        {final}
      </span>
    </span>
  );
}
