"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  BedDouble,
  Droplets,
  Flower2,
  HeartHandshake,
  MapPin,
  SprayCan,
  Star,
  Tag,
  type LucideIcon,
} from "lucide-react";
import type { Testimonial } from "@/lib/site-config";
import { Laurel } from "@/components/room/laurel";
import { CountUp } from "@/components/room/count-up";
import { useRevealPhase } from "@/lib/use-reveal-phase";
import { formatRating, type ReviewSummary } from "@/components/room/review-summary";
import { WriteReview } from "@/components/room/write-review";
import { cn } from "@/lib/utils";

const TOPIC_ICONS: Record<string, LucideIcon> = {
  SprayCan,
  MapPin,
  HeartHandshake,
  Flower2,
  BedDouble,
  Droplets,
  Tag,
};

const PREVIEW = 6;
const LONG = 150;

export function ReviewsSection({
  reviews,
  summary,
  brandName,
  room,
  whatsappNumber,
}: {
  reviews: Testimonial[];
  summary: ReviewSummary;
  brandName: string;
  room: { slug: string; name: string };
  whatsappNumber: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const headRef = useRef<HTMLDivElement>(null);
  // Static if already on screen at load (no flash back to empty), otherwise animates in on arrival.
  const phase = useRevealPhase(headRef);
  const hidden = phase === "hidden";
  const instant = phase !== "shown";

  if (!reviews.length) {
    return (
      <div className="flex flex-col items-center rounded-[18px] border border-dashed border-gold/50 bg-cream-light px-6 py-10 text-center">
        <p className="font-serif text-[1.8rem] font-bold text-emerald">No reviews yet</p>
        <p className="mt-1 text-base text-ui-muted">Stayed in {room.name}? Be the first to tell other guests how it went.</p>
        <WriteReview room={room} whatsappNumber={whatsappNumber} className="mt-6" />
      </div>
    );
  }

  const shown = showAll ? reviews : reviews.slice(0, PREVIEW);
  const maxBar = Math.max(1, ...summary.distribution);
  // The laurels swing in around the number as it counts up. Transform and opacity only.
  const laurel = (side: 1 | -1) => ({
    initial: false as const,
    animate: hidden ? { opacity: 0, rotate: -14 * side, x: 14 * side } : { opacity: 1, rotate: 0, x: 0 },
    transition: instant ? { duration: 0 } : { duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] as const },
    style: { willChange: "transform, opacity" },
  });

  return (
    <div>
      {/* Headline rating */}
      {/* Phones: the score beside its title, in one short row. Wider: centred, large. */}
      <div ref={headRef} className="grid grid-cols-[auto_1fr] items-center gap-x-4 sm:flex sm:flex-col sm:items-center sm:text-center">
        <div className="row-span-3 flex items-center gap-1 sm:gap-4">
          <motion.span {...laurel(1)}>
            <Laurel className="h-[52px] w-[36px] text-gold-dark sm:h-[100px] sm:w-[70px]" />
          </motion.span>
          <CountUp
            value={summary.average}
            format={formatRating}
            phase={phase}
            className="font-serif text-[52px] font-bold leading-none tracking-tight sm:text-[108px]"
          />
          <motion.span {...laurel(-1)}>
            <Laurel side="right" className="h-[52px] w-[36px] text-gold-dark sm:h-[100px] sm:w-[70px]" />
          </motion.span>
        </div>
        <p className="font-serif text-[24px] font-bold leading-tight text-emerald sm:mt-2 sm:text-[30px]">{summary.guestFavourite ? "Guest favourite" : "Guest reviews"}</p>
        <p className="mt-1 hidden max-w-[22rem] text-[17px] leading-snug text-ui-muted sm:block">
          {summary.guestFavourite
            ? `Guests love their stay at ${brandName}, based on ratings and reviews`
            : `What guests say about their stay at ${brandName}`}
        </p>
        <p className="text-sm font-semibold text-ui-muted sm:mt-3">
          {summary.count} {summary.count === 1 ? "review" : "reviews"}
        </p>
      </div>

      {/* Overall bars + topic scores */}
      {/* Phones: the bars across the top, the five scores in a lattice below. Wider: one row. */}
      <div className="mt-6 lg:mt-12">
        <dl className="-mx-5 flex snap-x scroll-px-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:divide-x sm:divide-ui-line sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
          <div className="hidden sm:block sm:w-44 sm:shrink-0 sm:pr-6">
            <dt className="text-sm font-semibold">Overall rating</dt>
            <dd className="mt-2 space-y-[5px]">
              {summary.distribution.map((n, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-2 tabular-nums">{5 - i}</span>
                  <span className="h-1 flex-1 overflow-hidden rounded-full bg-ui-line">
                    {/* Fixed width, grown with scaleX: no layout work per frame. */}
                    <motion.span
                      className="block h-full origin-left rounded-full bg-gold-dark"
                      style={{ width: `${(n / maxBar) * 100}%` }}
                      initial={false}
                      animate={{ scaleX: hidden ? 0 : 1 }}
                      transition={instant ? { duration: 0 } : { duration: 0.9, delay: 0.25 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </span>
                </div>
              ))}
            </dd>
          </div>
          {summary.topics.slice(0, 5).map((t, i) => {
            const Icon = TOPIC_ICONS[t.icon] ?? Star;
            return (
              <div
                key={t.key}
                className={`flex w-[6.6rem] shrink-0 snap-start flex-col justify-between py-1 pr-3 sm:w-auto sm:min-w-0 sm:flex-1 sm:px-5 sm:py-0 ${i ? "border-l border-ui-hair pl-3" : ""}`}
              >
                <Icon className="mb-2 h-5 w-5 text-emerald sm:order-last sm:mb-0 sm:mt-7 sm:h-8 sm:w-8" strokeWidth={1.4} aria-hidden="true" />
                <div>
                  <dt className="truncate text-[13px] font-semibold sm:text-sm">{t.key}</dt>
                  <dd className="font-serif text-xl font-bold">{t.score.toFixed(1)}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>

      {/* Guests mention */}
      {summary.topics.length ? (
        <div className="mt-8 lg:mt-12">
          <h3 className="font-serif text-[22px] font-bold sm:text-[28px]">Guests mention</h3>
          <ul className="-mx-5 mt-3 flex gap-2.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:mt-5 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:px-0.5 [&::-webkit-scrollbar]:hidden">
            {summary.topics.map((t) => {
              const Icon = TOPIC_ICONS[t.icon] ?? Star;
              return (
                <li
                  key={t.key}
                  className="flex shrink-0 items-center gap-2 rounded-full bg-cream-light px-3.5 py-2 text-[14px] font-semibold shadow-ring sm:gap-2.5 sm:px-5 sm:py-3 sm:text-base"
                >
                  <Icon className="h-5 w-5 text-emerald" strokeWidth={1.6} aria-hidden="true" />
                  {t.key}
                  <span className="font-normal text-ui-muted">{t.mentions}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {/* Reviews */}
      <ul className="mt-8 grid gap-4 sm:gap-5 lg:mt-12 md:grid-cols-2 md:gap-6">
        {shown.map((r, i) => (
          <ReviewItem key={r.author + i} review={r} index={i % PREVIEW} />
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        {reviews.length > PREVIEW && !showAll ? (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-full border border-ui-line bg-cream-light px-6 py-3 text-base font-semibold transition hover:bg-ui-soft"
          >
            Show all {reviews.length} reviews
          </button>
        ) : null}
        <WriteReview room={room} whatsappNumber={whatsappNumber} />
      </div>
    </div>
  );
}

/** "March 2026" for reviews written on the site. */
function monthYear(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function ReviewItem({ review, index }: { review: Testimonial; index: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const phase = useRevealPhase(ref);
  const when = monthYear(review.date);
  const long = review.quote.length > LONG;
  const rating = Math.round(Number(review.rating)) || 0;

  return (
    <motion.li
      ref={ref}
      initial={false}
      animate={phase === "hidden" ? { opacity: 0, y: 18 } : { opacity: 1, y: 0 }}
      transition={phase === "shown" ? { duration: 0.55, delay: (index % 2) * 0.07, ease: [0.16, 1, 0.3, 1] } : { duration: 0 }}
      className="relative rounded-[18px] border border-gold/30 bg-cream-light p-5 shadow-soft transition-shadow duration-300 hover:shadow-float"
    >
      <svg
        viewBox="0 0 32 24"
        className="absolute right-5 top-4 h-7 w-9 text-gold/45"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M0 24V14C0 6 4.5 1.5 12 0l1.5 3.2C9 4.6 7 7.4 7 11h6v13H0Zm19 0V14c0-8 4.5-12.5 12-14l1 3.2C27.5 4.6 26 7.4 26 11h6v13H19Z" />
      </svg>
      <div className="flex items-center gap-3">
        <span
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emerald font-serif text-xl font-bold text-cream-light ring-2 ring-gold/60 ring-offset-2 ring-offset-cream-light"
          aria-hidden="true"
        >
          {review.author.trim().charAt(0).toUpperCase()}
        </span>
        <div>
          <p className="font-serif text-[1.45rem] font-bold leading-tight">
            <span className="relative inline-block">
              <span
                className="absolute inset-x-[-0.12em] bottom-[0.06em] h-[0.3em] -skew-x-6 rounded-full bg-[linear-gradient(90deg,rgba(224,199,126,0.75),rgba(199,162,74,0.45))]"
                aria-hidden="true"
              />
              <span className="ui-text-sheen relative text-emerald">{review.author}</span>
            </span>
          </p>
          {review.location || when ? (
            <p className="text-sm font-semibold italic text-gold-dark">
              {[review.location, when].filter(Boolean).join(" · ")}
            </p>
          ) : null}
        </div>
      </div>
      {rating ? (
        <div className="mt-3 flex items-center gap-[3px]" aria-label={`${rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={cn("h-4 w-4", i < rating ? "fill-gold text-gold" : "text-ui-line")} aria-hidden="true" />
          ))}
        </div>
      ) : null}
      <p
        className={cn(
          "mt-2 text-[1.05rem] font-medium leading-7 text-ink",
          long && !open && "line-clamp-3"
        )}
      >
        {review.quote}
      </p>
      {long ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="mt-2 text-base font-bold text-emerald underline decoration-gold decoration-2 underline-offset-4"
        >
          {open ? "Show less" : "Show more"}
        </button>
      ) : null}
      {review.hostReply ? (
        <div className="mt-4 rounded-[12px] border-l-[3px] border-gold bg-gold/[0.08] px-4 py-3">
          <p className="text-sm font-bold text-emerald">Reply from the host</p>
          <p className="mt-1 text-[0.95rem] leading-6 text-ink/85">{review.hostReply}</p>
        </div>
      ) : null}
    </motion.li>
  );
}
