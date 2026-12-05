"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Phones and tablets: price and a booking button pinned to the bottom of the
 * screen. It steps aside while the booking card or the footer is on screen.
 */
export function MobileBookBar({ priceNight }: { priceNight: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const targets = [document.getElementById("room-booking"), document.querySelector("footer")].filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!targets.length) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setHidden(visible.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <div
      id="mobile-book-bar"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-ui-hair bg-cream-light px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-ui shadow-[0_-6px_16px_rgba(0,0,0,0.06)] transition-transform duration-300 lg:hidden",
        hidden && "translate-y-full"
      )}
      aria-hidden={hidden}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="leading-tight">
            <span className="text-xl font-bold text-sindoor">{priceNight}</span>{" "}
            <span className="text-sm text-ink/70">/ night</span>
          </p>
          <p className="mt-0.5 text-xs text-ink/65">Free cancellation up to 24 hrs before</p>
        </div>
        <a
          href="#room-booking"
          tabIndex={hidden ? -1 : 0}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-emerald px-6 text-[15px] font-semibold text-cream-light transition-colors hover:bg-emerald-dark"
        >
          Check dates
        </a>
      </div>
    </div>
  );
}
