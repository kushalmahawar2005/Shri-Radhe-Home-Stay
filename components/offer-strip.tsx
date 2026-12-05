import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** Real perks of booking here, never invented discounts. */
const OFFERS: { lead: string; rest: string; tone: string }[] = [
  { lead: `₹${siteConfig.advanceAmount}`, rest: "to confirm your booking", tone: "text-emerald" },
  { lead: "Free", rest: "tea, coffee & milk in every room", tone: "text-gold-dark" },
  { lead: "Free cancellation", rest: "up to 24 hours before check-in", tone: "text-emerald" },
  { lead: "Best price", rest: "when you book with us", tone: "text-gold-dark" },
  { lead: siteConfig.templeWalkTime, rest: "to Shrinathji Temple", tone: "text-emerald" },
];

/** A small lotus used to separate the offers. */
function Lotus() {
  return (
    <svg viewBox="-14 0 28 16" className="h-3.5 w-6 shrink-0 text-gold" fill="currentColor" aria-hidden="true">
      <path d="M0 15 C-3.5 10 -3 4 0 0 C3 4 3.5 10 0 15 Z" />
      <path d="M0 15 C-6 13 -9 8 -8.5 3 C-4.5 5 -1.5 9 0 15 Z" opacity="0.75" />
      <path d="M0 15 C6 13 9 8 8.5 3 C4.5 5 1.5 9 0 15 Z" opacity="0.75" />
      <path d="M0 15 C-8 15.5 -12.5 13 -14 9.5 C-9 9 -4 11.5 0 15 Z" opacity="0.5" />
      <path d="M0 15 C8 15.5 12.5 13 14 9.5 C9 9 4 11.5 0 15 Z" opacity="0.5" />
    </svg>
  );
}

/**
 * Offers strip: a fixed "Offers" label and the perks gliding past behind it.
 * The list is written twice so the loop is seamless; the copy is hidden from
 * screen readers, which get the list once.
 */
export function OfferStrip({ className }: { className?: string }) {
  const items = (hidden: boolean) =>
    OFFERS.map((o) => (
      <li key={o.lead + hidden} className="flex shrink-0 items-center gap-5 pr-5" aria-hidden={hidden || undefined}>
        <span className="whitespace-nowrap text-[0.95rem] font-medium text-ink/85">
          <strong className={cn("text-[1rem] font-bold", o.tone)}>{o.lead}</strong> {o.rest}
        </span>
        <Lotus />
      </li>
    ));

  return (
    <div
      className={cn(
        "offer-strip hidden items-stretch md:flex overflow-hidden rounded-full border border-gold/35 bg-cream-light shadow-soft",
        className
      )}
    >
      <p className="relative z-10 flex shrink-0 items-center gap-2 rounded-full bg-emerald py-2 pl-4 pr-5 text-sm font-semibold text-cream-light">
        <svg viewBox="0 0 24 24" className="offer-twinkle h-4 w-4 text-[#f1d58c]" fill="currentColor" aria-hidden="true">
          <path d="M12 2 L13.8 9.2 L21 11 L13.8 12.8 L12 20 L10.2 12.8 L3 11 L10.2 9.2 Z" />
        </svg>
        Offers
      </p>
      <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
        <ul className="offer-marquee flex w-max items-center py-2 pl-5">
          {items(false)}
          {items(true)}
        </ul>
      </div>
    </div>
  );
}
