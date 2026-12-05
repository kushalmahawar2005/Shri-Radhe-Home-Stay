"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Car, Bike, Footprints, MapPin } from "lucide-react";
import {
  attractions,
  attractionCategories,
} from "@/lib/site-config";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

export function AttractionsList() {
  const [active, setActive] =
    useState<(typeof attractionCategories)[number]>("All Places");

  const list =
    active === "All Places"
      ? attractions
      : attractions.filter((a) => a.category === active);

  return (
    <div className="min-w-0">
      {/* filter tabs */}
      <div role="group" aria-label="Filter places" className="flex flex-wrap justify-center gap-1.5 py-1 sm:gap-2">
        {attractionCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActive(cat)}
            aria-pressed={active === cat}
            className={cn(
              "min-h-9 shrink-0 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald sm:min-h-10 sm:px-4 sm:py-2 sm:text-sm",
              active === cat
                ? "border-emerald bg-emerald text-cream-light"
                : "border-gold/40 bg-cream-light text-ink/80 hover:border-emerald hover:text-emerald"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cards: one per row on phones, two on tablets, three on desktop; a short last row sits centred. */}
      <motion.ul layout className="mt-5 flex flex-col gap-5 sm:mt-8 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-6">
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((a, i) => (
            <motion.li
              key={a.name}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex min-w-0 sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
            >
              {/* The card lifts on hover; it sits inside the li because framer-motion owns the li's transform. */}
              <article className="group flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gold/30 bg-cream-light shadow-soft transition-[transform,box-shadow,border-color] duration-500 ease-out hover:border-gold/70 hover:shadow-[0_26px_50px_-24px_rgba(30,60,45,0.45)] motion-safe:hover:-translate-y-1.5">
                <figure className="relative aspect-[3/2] shrink-0 overflow-hidden">
                  <span className="absolute left-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-emerald text-xs font-bold text-cream-light shadow transition-[transform,background-color] duration-500 group-hover:bg-gold-dark motion-safe:group-hover:rotate-[360deg] motion-safe:group-hover:scale-110">
                    {i + 1}
                  </span>
                  <Image
                    src={a.image}
                    alt={a.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.07]"
                  />
                  {/* Warm evening wash and a slow light sweep across the photo. */}
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-dark/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
                  <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 group-hover:opacity-100 motion-safe:transition-[left,opacity] motion-safe:duration-1000 motion-safe:ease-out motion-safe:group-hover:left-[120%]" aria-hidden="true" />
                </figure>

                <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <h2 className="font-serif text-[1.6rem] font-bold leading-tight text-ink transition-colors duration-300 group-hover:text-emerald sm:text-2xl">
                      {a.name}
                    </h2>
                    <span className="rounded-full bg-gold/15 px-3 py-0.5 text-xs font-medium text-gold-dark transition-colors duration-300 group-hover:bg-gold/25">
                      {a.category}
                    </span>
                  </div>
                  {/* Gold rule that draws in under the title. */}
                  <span className="block h-px w-12 origin-left bg-gold/60 transition-[width] duration-500 ease-out group-hover:w-24" aria-hidden="true" />
                  <p className="line-clamp-2 text-base leading-relaxed text-ink/80 sm:text-[0.95rem]">{a.blurb}</p>

                  <div className="mt-auto flex flex-col gap-4 pt-1">
                    <div className="flex w-full flex-wrap gap-x-5 gap-y-1 text-[0.95rem] text-ink/80 sm:text-sm [&_svg]:transition-transform [&_svg]:duration-300 motion-safe:group-hover:[&_svg]:-translate-y-0.5">
                      <span className="flex items-center gap-1.5 whitespace-nowrap">
                        <Car className="h-4 w-4 shrink-0 text-emerald" /> {a.byCar}
                      </span>
                      <span className="flex items-center gap-1.5 whitespace-nowrap">
                        <Bike className="h-4 w-4 shrink-0 text-emerald" /> {a.byBike}
                      </span>
                      {a.byWalk !== "—" ? (
                        <span className="flex items-center gap-1.5 whitespace-nowrap">
                          <Footprints className="h-4 w-4 shrink-0 text-emerald" /> {a.byWalk}
                        </span>
                      ) : null}
                    </div>

                    <a
                      href={a.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/map inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border-2 border-gold px-4 py-1.5 text-sm font-semibold uppercase tracking-wide text-emerald transition-colors duration-300 hover:border-emerald hover:bg-emerald hover:text-cream-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
                    >
                      <MapPin className="h-4 w-4 transition-transform duration-300 motion-safe:group-hover/map:animate-bounce" /> View on Map
                    </a>
                  </div>
                </div>
              </article>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
