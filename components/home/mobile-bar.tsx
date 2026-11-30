"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Phone-only booking bar. It stays out of the way while the hero's booking
 * card is on screen, rises in once the reader scrolls past it, and steps
 * aside again if they scroll back up.
 */
export function MobileBookingBar({ whatsappHref, telHref }: { whatsappHref: string; telHref: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const card = document.getElementById("home-booking");
    if (!card) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(card);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <style
        // Raw CSS: React would escape the attribute selector's quotes differently on server and client.
        dangerouslySetInnerHTML={{
          __html:
            '@media (max-width:1023px){body:has(#home-booking-bar) a[aria-label="Book on WhatsApp"]{display:none}body:has(#home-booking-bar) footer{padding-bottom:6rem}html:has(#home-booking-bar[aria-hidden="false"]){scroll-padding-bottom:5.75rem}}',
        }}
      />
      <nav
        id="home-booking-bar"
        aria-label="Quick booking"
        aria-hidden={!shown}
        className={cn(
          "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-2 gap-2 rounded-[1.25rem] border border-gold/45 bg-cream-light/95 p-1.5 shadow-[0_18px_40px_-14px_rgba(30,60,45,0.45)] backdrop-blur-md transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden",
          shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[calc(100%+1.5rem)] opacity-0"
        )}
      >
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={shown ? undefined : -1}
          className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-[0.9rem] bg-white text-[0.95rem] font-semibold text-emerald ring-1 ring-emerald/15 transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#25D366] text-white">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          WhatsApp
        </a>
        <a
          href={telHref}
          tabIndex={shown ? undefined : -1}
          className="inline-flex h-12 items-center justify-center gap-2.5 rounded-[0.9rem] bg-emerald text-[0.95rem] font-semibold text-cream-light transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gold/90 text-emerald-dark">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          Call Now
        </a>
      </nav>
    </>
  );
}
