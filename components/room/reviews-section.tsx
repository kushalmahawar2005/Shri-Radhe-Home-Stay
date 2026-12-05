"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import type { Testimonial } from "@/lib/site-config";
import { useRevealPhase } from "@/lib/use-reveal-phase";
import { formatRating, type ReviewSummary } from "@/components/room/review-summary";
import { WriteReview } from "@/components/room/write-review";
import { cn } from "@/lib/utils";

const PREVIEW = 6;
const LONG = 150;

export function ReviewsSection({
  reviews,
  summary,
  room,
  whatsappNumber,
}: {
  reviews: Testimonial[];
  summary: ReviewSummary;
  room: { slug: string; name: string };
  whatsappNumber: string;
}) {
  const [showAll, setShowAll] = useState(false);
  if (!reviews.length) {
    return (
      <div className="flex flex-col items-center rounded-[18px] border border-dashed border-gold/50 bg-cream-light px-6 py-10 text-center">
        <p className="font-serif text-[1.8rem] font-bold text-ink">No reviews yet</p>
        <p className="mt-1 text-base text-ui-muted">Stayed in {room.name}? Be the first to tell other guests how it went.</p>
        <WriteReview room={room} whatsappNumber={whatsappNumber} className="mt-6" />
      </div>
    );
  }

  const shown = showAll ? reviews : reviews.slice(0, PREVIEW);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 className="font-serif text-[1.75rem] font-semibold leading-tight text-ink sm:text-[2rem]">Guest reviews</h2>
        <p className="flex items-center gap-1.5 text-base text-ink">
          <Star className="h-4 w-4 fill-gold text-gold" aria-hidden="true" />
          <span className="font-semibold">{formatRating(summary.average)}</span>
          <span className="text-ink/60">
            from {summary.count} {summary.count === 1 ? "review" : "reviews"}
          </span>
        </p>
      </div>

      {/* Reviews */}
      <ul className="mt-6 grid gap-4 md:grid-cols-2 md:gap-5">
        {shown.map((r, i) => (
          <ReviewItem key={r.author + i} review={r} index={i % PREVIEW} />
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-3">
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
                className="absolute inset-x-[-0.12em] bottom-[0.06em] h-[0.3em] -skew-x-6 rounded-full bg-[linear-gradient(90deg,rgba(240,201,120,0.75),rgba(217,160,67,0.45))]"
                aria-hidden="true"
              />
              <span className="ui-text-sheen relative text-ink">{review.author}</span>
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
          className="mt-2 text-base font-bold text-ink underline decoration-gold decoration-2 underline-offset-4"
        >
          {open ? "Show less" : "Show more"}
        </button>
      ) : null}
      {review.hostReply ? (
        <div className="mt-4 rounded-[12px] border-l-[3px] border-gold bg-gold/[0.08] px-4 py-3">
          <p className="text-sm font-bold text-ink">Reply from the host</p>
          <p className="mt-1 text-[0.95rem] leading-6 text-ink/85">{review.hostReply}</p>
        </div>
      ) : null}
    </motion.li>
  );
}
