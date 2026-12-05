"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Car, Footprints, MapPin } from "lucide-react";
import { attractions, type Attraction } from "@/lib/site-config";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

const ALL = "All places";

/** "1.2 km" → 1.2, for ordering places nearest first. */
const km = (a: Attraction) => parseFloat(a.byCar) || Infinity;

/** "5 Min" → "5 min", "8 Min Walk" → "8 min walk". */
const lower = (s: string) => s.replace(/\bMin\b/g, "min").replace(/\bWalk\b/g, "walk");

// Nearest first; the filter only offers categories that have a place in them.
const PLACES = [...attractions].sort((a, b) => km(a) - km(b));
const FILTERS = [ALL, ...Array.from(new Set(PLACES.map((a) => a.category)))];

export function AttractionsList({ header }: { header?: React.ReactNode }) {
  const [active, setActive] = useState(ALL);
  const list = active === ALL ? PLACES : PLACES.filter((a) => a.category === active);

  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-end lg:justify-between">
        {header}
        <div
          role="group"
          aria-label="Filter places"
          className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-ink/10 bg-white p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {FILTERS.map((cat) => {
            const on = active === cat;
            const count = cat === ALL ? PLACES.length : PLACES.filter((a) => a.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActive(cat)}
                aria-pressed={on}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                  on ? "bg-emerald text-cream-light" : "text-ink hover:bg-cream-alt"
                )}
              >
                {cat}
                <span className={cn("tabular-nums", on ? "text-cream-light/70" : "text-ink/50")}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <motion.ul layout className="mt-5 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((a, i) => (
            <motion.li
              key={a.name}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0"
            >
              <article className="flex w-full min-w-0 flex-col overflow-hidden rounded-[1.25rem] border border-ink/[0.08] bg-white">
                <figure className="relative aspect-[16/9] shrink-0 bg-cream-alt sm:aspect-[3/2]">
                  <Image
                    src={a.image}
                    alt={a.alt}
                    fill
                    priority={i < 3}
                    loading={i < 3 ? undefined : "lazy"}
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-ink">
                    {a.category}
                  </span>
                </figure>

                <div className="flex flex-1 flex-col px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
                  <h2 className="font-serif text-[1.35rem] font-semibold leading-tight text-ink sm:text-[1.6rem]">{a.name}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80 sm:mt-1.5 sm:text-[0.95rem]">{a.blurb}</p>

                  {/* How far it is from the villa. */}
                  <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-ink/[0.07] pt-3 text-sm text-ink sm:mt-4 sm:pt-3.5">
                    <div className="flex items-center gap-1.5">
                      <dt className="sr-only">By road</dt>
                      <Car className="h-4 w-4 shrink-0 text-ink/60" aria-hidden="true" />
                      <dd>
                        <span className="font-semibold">{a.byCar}</span>
                        <span className="text-ink/70">, {lower(a.byBike)}</span>
                      </dd>
                    </div>
                    {a.byWalk !== "—" ? (
                      <div className="flex items-center gap-1.5">
                        <dt className="sr-only">On foot</dt>
                        <Footprints className="h-4 w-4 shrink-0 text-ink/60" aria-hidden="true" />
                        <dd className="font-semibold">{lower(a.byWalk)}</dd>
                      </div>
                    ) : null}
                  </dl>

                  <a
                    href={a.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-10 items-center sm:mt-4 justify-center gap-1.5 rounded-full border border-emerald/70 px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-[#F6E4E1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" /> Open in Google Maps
                  </a>
                </div>
              </article>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
