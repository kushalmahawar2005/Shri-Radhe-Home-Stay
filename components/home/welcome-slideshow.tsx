"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { BLUR_DATA_URL, cn } from "@/lib/utils";
import { useSwipeSlides } from "@/lib/use-swipe";

/** Photos of the villa shown in the welcome frame. The first is the one the server renders. */
const PHOTOS = [
  {
    src: "/images/building.jpg",
    alt: "The red Rajasthani facade of Shri Radha Villa Stay in Nathdwara",
    label: "The villa",
    position: "46% 50%",
  },
  {
    src: "/images/hero/villa-twilight.webp",
    alt: "Shri Radha Villa Stay at dusk, with lit jharokha balconies and diyas",
    label: "At dusk",
    position: "50% 30%",
  },
  {
    src: "/images/rooms/common-space/03.webp",
    alt: "A hand-painted jharokha mural in the villa's entrance",
    label: "Entrance mural",
    position: "50% 50%",
  },
  {
    src: "/images/rooms/common-space/04.webp",
    alt: "Hand-painted jharokha on a white wall at the end of the villa's chequered hallway",
    label: "Painted jharokha",
    position: "50% 50%",
  },
  {
    src: "/images/rooms/radhika-rajkunj/01.webp",
    alt: "A sitting corner with two cane chairs, a round table and a patterned rug",
    label: "Sitting corner",
    position: "50% 50%",
  },
] as const;

const INTERVAL_MS = 3000;

/**
 * Photos cross-fade to the next one every 3 seconds. The dots, arrow keys and
 * a swipe also change them (and restart the 3 seconds). It holds still while
 * off screen, while a finger is on it, and for readers who prefer reduced motion.
 */
export function WelcomeSlideshow({ className }: { className?: string }) {
  const [slide, setSlide] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [offscreen, setOffscreen] = useState(true);
  const frameRef = useRef<HTMLDivElement>(null);
  const count = PHOTOS.length;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const io = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    io.observe(frame);
    return () => io.disconnect();
  }, []);

  // Each slide change restarts the timer, so a manual change also gets its full 3 seconds.
  const swipe = useSwipeSlides({ count, index: slide, onChange: setSlide });
  const dragging = swipe.dragging;

  useEffect(() => {
    if (offscreen || reducedMotion || dragging) return;
    const id = window.setTimeout(() => setSlide((s) => (s + 1) % count), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [slide, offscreen, reducedMotion, dragging, count]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  function go(i: number) {
    const target = (i + count) % count;
    if (target !== slide) setSlide(target);
  }

  return (
    <div
      ref={frameRef}
      className={cn("relative touch-pan-y select-none overflow-hidden bg-cream-alt", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Around the villa"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(slide - 1);
        if (e.key === "ArrowRight") go(slide + 1);
      }}
      {...swipe.handlers}
    >
      {PHOTOS.map((photo, i) => {
        const active = i === slide;
        const peeking = swipe.isPeeking(i);
        return (
          <motion.div
            key={photo.src}
            className={cn("absolute inset-0", active || peeking ? "z-[2]" : "z-[1]")}
            style={swipe.slideStyle(i)}
          >
            <Image
              src={photo.src}
              alt={active ? photo.alt : ""}
              aria-hidden={!active}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              draggable={false}
              style={{ objectPosition: photo.position }}
              className={cn(
                "object-cover",
                peeking ? "opacity-100" : "transition-opacity duration-1000 ease-in-out",
                active ? "opacity-100" : !peeking && "opacity-0"
              )}
            />
          </motion.div>
        );
      })}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-44 bg-gradient-to-t from-[#0a1a13]/90 via-[#0a1a13]/55 to-transparent" aria-hidden="true" />

      <div className="absolute inset-x-0 bottom-0 z-[4] flex items-end justify-between gap-4 p-5 sm:p-6 lg:p-[calc(var(--s)*1.4)]">
        {/* The live region stays mounted so screen readers announce each new photo's name. */}
        <div aria-live="polite">
          <div key={slide} className="home-caption-in text-cream-light">
            <p className="text-xs font-bold tracking-[0.18em] text-[#f1d58c] [text-shadow:0_1px_8px_rgba(8,20,15,0.8)] lg:text-[length:calc(var(--s)*0.72)]">
              {String(slide + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </p>
            <p className="mt-0.5 font-serif text-[1.4rem] font-bold leading-tight [text-shadow:0_2px_14px_rgba(8,20,15,0.8)] sm:text-[1.75rem] lg:text-[length:calc(var(--s)*1.75)]">
              {PHOTOS[slide].label}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 pb-1.5">
          {PHOTOS.map((photo, i) => {
            const active = i === slide;
            return (
              <button
                key={photo.src}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show photo ${i + 1} of ${count}: ${photo.label}`}
                aria-current={active}
                className={cn(
                  "h-2 rounded-full transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light",
                  active ? "w-9 bg-[#f1d58c]" : "w-2 bg-white/60 hover:scale-125 hover:bg-white"
                )}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
