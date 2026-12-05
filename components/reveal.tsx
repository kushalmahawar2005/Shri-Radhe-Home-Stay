"use client";

import { useRef } from "react";
import { motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import { useRevealPhase } from "@/lib/use-reveal-phase";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Children of a <RevealGroup> use these. "hidden" is instant: it is only ever
 * entered while the element is off screen, so nothing visible blinks out.
 */
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 26, transition: { duration: 0 } },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
  // Already on screen at load: final state, no movement.
  still: { opacity: 1, y: 0, transition: { duration: 0 } },
};

/**
 * Scroll-reveal wrapper: fades + slides up once on entering the viewport.
 *
 * The server HTML shows the content as-is, so nothing is invisible while the
 * page's JavaScript loads, and anything already on screen at load stays put.
 * Only content still below the fold is hidden, then eased in as it arrives.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLElement>(null);
  const phase = useRevealPhase(ref);
  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag
      ref={ref as React.RefObject<HTMLDivElement>}
      className={cn(className)}
      initial={false}
      animate={phase === "hidden" ? { opacity: 0, y: 26 } : { opacity: 1, y: 0 }}
      transition={phase === "shown" ? { duration: 0.6, ease: EASE, delay } : { duration: 0 }}
    >
      {children}
    </MotionTag>
  );
}

/** Staggered container — children use `fadeUpVariants` motion items. */
export function RevealGroup({
  children,
  className,
  stagger = 0.1,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const phase = useRevealPhase(ref);
  return (
    <motion.div
      ref={ref}
      className={cn(className)}
      initial={false}
      animate={phase === "hidden" ? "hidden" : phase === "shown" ? "show" : "still"}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger } },
        still: {},
      }}
    >
      {children}
    </motion.div>
  );
}

export const fadeUpVariants = fadeUp;
