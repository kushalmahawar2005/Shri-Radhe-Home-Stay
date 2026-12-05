"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type Phase = "idle" | "loading" | "done";

/**
 * A thin gold bar across the top while the next page loads, like an app's
 * navigation indicator. It starts on a tap of any link to another page of
 * this site and finishes when the new page is in.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // Not checking defaultPrevented: next/link always prevents it to route on the client.
      // A swipe's click is stopped before it reaches the window, so it never lands here.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      // Same page (only the hash or nothing changes): no load to show.
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      clear();
      setPhase("loading");
      // Safety net: never leave the bar hanging if the navigation is abandoned.
      timers.current.push(window.setTimeout(() => setPhase("idle"), 10000));
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    setPhase((p) => (p === "loading" ? "done" : p));
  }, [pathname]);

  useEffect(() => {
    if (phase !== "done") return;
    clear();
    timers.current.push(window.setTimeout(() => setPhase("idle"), 450));
    return clear;
  }, [phase]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]" aria-hidden="true">
      <div
        className={cn(
          "h-full origin-left bg-gradient-to-r from-gold via-[#f1d58c] to-gold shadow-[0_0_10px_rgba(224,199,126,0.8)]",
          phase === "idle" && "scale-x-0 opacity-0 transition-opacity duration-300",
          phase === "loading" && "scale-x-[0.85] opacity-100 transition-transform [transition-duration:2600ms] [transition-timing-function:cubic-bezier(0.1,0.7,0.2,1)]",
          phase === "done" && "scale-x-100 opacity-0 transition-[transform,opacity] [transition-duration:250ms,400ms] [transition-delay:0ms,150ms] ease-out"
        )}
      />
    </div>
  );
}
