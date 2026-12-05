"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * "static": final state, no animation (server HTML, reduced motion, or already
 * on screen when the page loads, e.g. after tapping a #reviews link).
 * "hidden": below the fold, waiting in its start state.
 * "shown": scrolled into view, animating to the final state.
 */
export type RevealPhase = "static" | "hidden" | "shown";

/**
 * Decides once, before the first paint after hydration, whether an element
 * should animate in. Anything already visible stays put, so nothing on screen
 * ever jumps back to an empty state.
 */
export function useRevealPhase(ref: React.RefObject<Element>): RevealPhase {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<RevealPhase>("static");
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const r = el.getBoundingClientRect();
    const onScreen = r.bottom > 0 && r.top < window.innerHeight;
    // Opened via a link like #reviews: the browser is about to jump here, so treat it as on screen.
    let hashTarget: Element | null = null;
    try {
      hashTarget = window.location.hash ? document.querySelector(decodeURIComponent(window.location.hash)) : null;
    } catch {
      hashTarget = null;
    }
    const landingHere = !!hashTarget && (hashTarget.contains(el) || el.contains(hashTarget));
    if (!onScreen && !landingHere) setPhase("hidden");
    // Only decided on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (inView && phase === "hidden") setPhase("shown");
  }, [inView, phase]);

  return phase;
}
