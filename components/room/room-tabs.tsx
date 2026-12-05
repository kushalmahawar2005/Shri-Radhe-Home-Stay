"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The reading line: a section is current once its top passes this point. It
 * sits a third of the way down the screen (never above the sticky header and
 * this bar: 150px on tablets and up, 80px on phones, which hide the site
 * header on room pages), so the section filling the screen is the one marked.
 */
const readingLine = () => Math.max(window.innerWidth >= 768 ? 150 : 80, window.innerHeight * 0.35);

/**
 * Section tabs that stay under the site header while the room page scrolls,
 * underlining whichever section is on screen.
 */
export function RoomTabs({ tabs }: { tabs: { id: string; label: string }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const listRef = useRef<HTMLUListElement>(null);
  // After a tab tap, hold that tab while the page glides there instead of
  // flicking through every section passed on the way. The hold ends once the
  // page has been still for a moment (or after 1.5s at most).
  const lock = useRef({ on: false, since: 0, lastScroll: 0 });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (lock.current.on) return;
      let current = tabs[0]?.id;
      const line = readingLine();
      for (const t of tabs) {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top - line <= 1) current = t.id;
      }
      // At the very bottom, the last section wins even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        const last = [...tabs].reverse().find((t) => {
          const el = document.getElementById(t.id);
          return el && el.getBoundingClientRect().top < window.innerHeight;
        });
        if (last) current = last.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (lock.current.on) {
        lock.current.lastScroll = performance.now();
        return;
      }
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Release the hold once the glide has stopped. The tapped tab stays marked
    // (a short section may end above the reading line); the next scroll re-checks.
    const release = window.setInterval(() => {
      const l = lock.current;
      if (!l.on) return;
      const now = performance.now();
      if ((now - l.since > 250 && now - l.lastScroll > 150) || now - l.since > 1500) l.on = false;
    }, 100);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.clearInterval(release);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [tabs]);

  // Keep the active tab in view when the strip scrolls sideways on phones.
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!list || !el) return;
    const left = el.offsetLeft - list.clientWidth / 2 + el.clientWidth / 2;
    list.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  return (
    <div id="room-tabs" className="sticky top-0 z-30 border-b border-ui-hair bg-cream/90 backdrop-blur-md md:top-[72px]">
      <nav aria-label="Room sections" className="container">
        <ul
          ref={listRef}
          className="-mx-5 flex gap-1 overflow-x-auto px-3 [scrollbar-width:none] sm:gap-4 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((t) => (
            <li key={t.id} data-tab={t.id} className="shrink-0">
              <a
                href={`#${t.id}`}
                onClick={() => {
                  setActive(t.id);
                  const now = performance.now();
                  lock.current = { on: true, since: now, lastScroll: now };
                }}
                aria-current={active === t.id ? "location" : undefined}
                className={cn(
                  "relative block whitespace-nowrap px-2.5 py-3 text-[0.9rem] font-semibold leading-6 transition-colors sm:px-3.5 sm:py-4 sm:font-serif sm:text-[1.3rem] sm:font-bold sm:leading-7",
                  active === t.id ? "text-ink" : "text-ink/70 hover:text-ink"
                )}
              >
                {t.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-2.5 bottom-0 h-[3px] rounded-full bg-gold transition-[opacity,transform] duration-300 sm:inset-x-3.5",
                    active === t.id ? "scale-x-100 opacity-100" : "scale-x-50 opacity-0"
                  )}
                />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
