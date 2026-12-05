"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Plays the animated logo (mark settles left, then the wordmark writes in)
 * on each full load of the home page, over the hero, then crossfades to the static
 * logo passed as `children`. The static logo stays in the layout the whole
 * time (invisible while the film plays) so the header never shifts.
 *
 * The film has a transparent background: HEVC-with-alpha for Safari, VP9
 * with alpha for Chrome/Firefox (Chrome cannot read the QuickTime file, so
 * it falls through to the WebM). Its wordmark is cream, for the dark hero.
 */
const PLAYBACK_RATE = 1.75;

export function LogoIntro({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<"off" | "playing" | "ended" | "cut">("off");
  const videoRef = useRef<HTMLVideoElement>(null);

  // Decide once, on mount: only at the top of the home page. The header lives
  // in the layout, so moving between pages in the app does not replay it.
  useEffect(() => {
    if (!enabled || reduced || window.scrollY > 10) return;
    setState("playing");
    // Run only on first mount; later changes to `enabled` are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Leaving the hero (scroll, menu) ends the film early: its cream wordmark
  // is meant for the dark photo, not the cream bar.
  useEffect(() => {
    if (!enabled && state === "playing") setState("cut");
  }, [enabled, state]);

  useEffect(() => {
    if (state !== "playing") return;
    const video = videoRef.current;
    // The film is 6s; played at 1.75x the intro is done in about 3.5s.
    if (video) video.defaultPlaybackRate = video.playbackRate = PLAYBACK_RATE;
    // Autoplay can be refused (e.g. iOS Low Power Mode): show the static logo.
    // An AbortError only means a newer play() call took over (React runs this
    // effect twice in development), so the film is still playing.
    video?.play().catch((err: DOMException) => {
      if (err?.name !== "AbortError") setState("ended");
    });
  }, [state]);

  return (
    <span className="relative inline-flex">
      {/* "cut" (left the hero mid-film) swaps at once: a slow crossfade there
          shows the two logos on top of each other. */}
      <span className={cn("transition-opacity", state === "cut" ? "duration-0" : "duration-700", state === "playing" ? "opacity-0" : "opacity-100")}>
        {children}
      </span>
      {state !== "off" ? (
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onEnded={() => setState("ended")}
          // A <source> the browser cannot use (Chrome skipping the QuickTime file)
          // also fires "error" here; only a real media error has video.error set.
          onError={(e) => {
            if (e.currentTarget.error) setState("ended");
          }}
          className={cn(
            "pointer-events-none absolute left-0 top-1/2 h-14 w-auto max-w-none -translate-y-1/2 transition-opacity md:h-16",
            state === "cut" ? "duration-0" : "duration-700",
            state === "playing" ? "opacity-100" : "opacity-0"
          )}
        >
          <source src="/videos/logo-intro.mov" type='video/quicktime; codecs="hvc1"' />
          <source src="/videos/logo-intro.webm" type="video/webm" />
        </video>
      ) : null}
    </span>
  );
}
