"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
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
        "fixed inset-x-0 bottom-0 z-40 border-t border-ui-hair bg-cream-light px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5 text-ui shadow-[0_-6px_16px_rgba(0,0,0,0.06)] transition-transform duration-300 lg:hidden",
        hidden && "translate-y-full"
      )}
      aria-hidden={hidden}
    >
      <div className="mx-auto max-w-xl">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p>
            <span className="font-serif text-2xl font-bold text-emerald">{priceNight}</span>{" "}
            <span className="text-base">night</span>
          </p>
          <p className="flex items-center gap-1.5 rounded-full bg-ui-soft px-3 py-1 text-[13px]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Free cancellation up to <span className="font-semibold">24 hrs</span> before
          </p>
        </div>
        <a
          href="#room-booking"
          tabIndex={hidden ? -1 : 0}
          className="mt-3 flex h-12 w-full items-center justify-center rounded-full bg-[linear-gradient(90deg,#163528_0%,#1E4A3C_50%,#2A5F4D_100%)] text-base font-semibold text-white active:scale-[0.98]"
        >
          Check availability
        </a>
      </div>
    </div>
  );
}
