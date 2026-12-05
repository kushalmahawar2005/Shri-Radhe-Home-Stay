"use client";

import { Fragment, createElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Scroll reveals for the home page.
 *
 * Content is visible by default: the server HTML, a reader without
 * JavaScript, a reader who prefers reduced motion and anything already on
 * screen at load all see it as-is. Only elements still below the fold when
 * the page hydrates are hidden, then eased in as they arrive.
 */

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

export type RevealVariant = "up" | "fade" | "left" | "right" | "pop" | "arch" | "draw";

const HIDDEN: Record<RevealVariant, React.CSSProperties> = {
  up: { opacity: 0, transform: "translate3d(0, 28px, 0)" },
  fade: { opacity: 0 },
  left: { opacity: 0, transform: "translate3d(-36px, 0, 0)" },
  right: { opacity: 0, transform: "translate3d(36px, 0, 0)" },
  pop: { opacity: 0, transform: "translate3d(0, 14px, 0) scale(0.94)" },
  // The jharokha frames open upward, like a curtain lifting.
  arch: { clipPath: "inset(100% 0% 0% 0%)", transform: "translate3d(0, 24px, 0)" },
  // The creeper border grows out from its keri.
  draw: { clipPath: "inset(0% 50% 0% 50%)" },
};

const SHOWN: React.CSSProperties = { opacity: 1, transform: "none" };
const SHOWN_CLIP: React.CSSProperties = { ...SHOWN, clipPath: "inset(0% 0% 0% 0%)" };
const isClip = (v: RevealVariant) => v === "arch" || v === "draw";

/* One shared observer for every reveal on the page. Several reveals may
   watch the same element, so each target keeps a set of listeners. */
type Listener = () => void;
const listeners = new Map<Element, Set<Listener>>();
let observer: IntersectionObserver | null = null;
function watch(el: Element, onEnter: Listener) {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          listeners.get(entry.target)?.forEach((fn) => fn());
          listeners.delete(entry.target);
          observer?.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0 }
    );
  }
  let set = listeners.get(el);
  if (!set) {
    set = new Set();
    listeners.set(el, set);
    observer.observe(el);
  }
  set.add(onEnter);
  return () => {
    const current = listeners.get(el);
    if (!current) return;
    current.delete(onEnter);
    if (current.size === 0) {
      listeners.delete(el);
      observer?.unobserve(el);
    }
  };
}

/** Splits a line into words that rise one after another (see .home-word). */
export function RiseWords({ text }: { text: string }) {
  const words = text.split(" ");
  return words.map((word, i) => (
    <Fragment key={i}>
      <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
        <span className="home-word" style={{ "--i": i } as React.CSSProperties}>
          {word}
        </span>
      </span>
      {i < words.length - 1 ? " " : null}
    </Fragment>
  ));
}

/**
 * Sets data-inview="false" on its element while it waits below the fold, then
 * "true" once it scrolls in, so CSS keyed on that attribute can animate its
 * children. Like Reveal, anything on screen at load or under reduced motion
 * never gets the attribute and renders as-is.
 */
export function InView({
  children,
  as = "div",
  className,
}: {
  children?: React.ReactNode;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "shown">("static");

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setState("hidden");
    return watch(el, () => setState("shown"));
  }, []);

  const inview = state === "static" ? undefined : String(state === "shown");
  return createElement(as, { ref, className, "data-inview": inview }, children);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type RevealProps = {
  children?: React.ReactNode;
  as?: keyof JSX.IntrinsicElements;
  variant?: RevealVariant;
  /** ms */
  delay?: number;
  /** ms */
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  "aria-hidden"?: boolean;
};

export function Reveal({
  children,
  as = "div",
  variant = "up",
  delay = 0,
  duration = 900,
  className,
  style,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "shown">("static");

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    // Already on screen at load, or sitting off to the side inside a horizontal
    // scroller (it would never intersect the viewport): leave it as rendered.
    if (rect.top < window.innerHeight * 0.92) return;
    if (rect.left >= window.innerWidth || rect.right <= 0) return;
    setState("hidden");
    // IntersectionObserver measures the clipped shape, and a fully clipped
    // element never counts as on screen, so clip reveals watch their parent.
    const target = isClip(variant) ? el.parentElement ?? el : el;
    let settle: number | undefined;
    const stop = watch(target, () => {
      setState("shown");
      // Once the entrance has played, hand the element back untouched: no
      // lingering clip-path (it would crop focus rings), transform or will-change.
      settle = window.setTimeout(() => setState("static"), delay + duration * 1.25 + 50);
    });
    return () => {
      stop();
      window.clearTimeout(settle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the variant is fixed for a mounted reveal
  }, []);

  const motionStyle: React.CSSProperties =
    state === "static"
      ? {}
      : state === "hidden"
        ? // Hide instantly (it is off screen), and only transition on the way in.
          { ...HIDDEN[variant], willChange: "opacity, transform" }
        : {
            ...(isClip(variant) ? SHOWN_CLIP : SHOWN),
            transitionProperty: "opacity, transform, clip-path",
            transitionDuration: `${Math.round(duration * 0.75)}ms, ${duration}ms, ${Math.round(duration * 1.2)}ms`,
            transitionTimingFunction: EASE,
            transitionDelay: `${delay}ms`,
          };

  return createElement(as, { ref, className: cn(className), style: { ...style, ...motionStyle }, ...rest }, children);
}
