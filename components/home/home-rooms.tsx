"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Snowflake, Users, Wind } from "lucide-react";
import type { Room } from "@/lib/site-config";
import { HomeHeading } from "@/components/home/home-heading";
import { Reveal } from "@/components/home/motion";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

const ENHANCED: Record<string, string> = {
  "/images/01.jpg": "/images/room-deluxe-enhanced.webp",
  "/images/r1.jpg": "/images/room-family-enhanced.webp",
  "/images/c1.jpg": "/images/room-premium-enhanced.webp",
};

type Filter = "all" | "ac" | "non-ac";

const isAc = (room: Room) => room.features.some((f) => f.trim().toLowerCase() === "ac");

export function HomeRooms({ rooms }: { rooms: Room[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const acCount = rooms.filter(isAc).length;
  const shown = rooms.filter((r) => (filter === "all" ? true : filter === "ac" ? isAc(r) : !isAc(r)));

  const tabs: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "All rooms", n: rooms.length },
    { id: "ac", label: "AC", n: acCount },
    { id: "non-ac", label: "Non-AC", n: rooms.length - acCount },
  ];

  return (
    <section id="rooms" aria-labelledby="rooms-heading" className="bg-cream-light py-16 sm:py-24">
      <div className="container">
        <HomeHeading
          id="rooms-heading"
          hindi="हमारे कमरे"
          title={`${rooms.length} rooms, each named for Radha and Krishna`}
          subtitle="Every room has an attached bathroom with geyser, free WiFi, mineral water and complimentary tea, coffee and milk."
        />

        <div className="mt-8 flex justify-center" role="group" aria-label="Filter rooms">
          <div className="inline-flex rounded-full border border-gold/40 bg-cream p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                aria-pressed={filter === t.id}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:px-5",
                  filter === t.id ? "bg-emerald text-cream-light shadow-soft" : "text-ink/75 hover:text-emerald"
                )}
              >
                {t.label} <span className={cn("tabular-nums", filter === t.id ? "text-cream-light/80" : "text-ink/70")}>{t.n}</span>
              </button>
            ))}
          </div>
        </div>

        <MotionConfig reducedMotion="user">
        <motion.ul layout className="relative mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-7 xl:grid-cols-4">
          <AnimatePresence initial={false} mode="popLayout">
          {shown.map((room, i) => {
            const ac = isAc(room);
            return (
              <motion.li
                key={room.slug}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
              <Reveal delay={(i % 4) * 80} className="h-full">
              <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#eadfc6] bg-[#fffdf8] shadow-[0_14px_34px_-26px_rgba(47,42,31,0.5)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-26px_rgba(47,42,31,0.55)]">
                <div className="relative aspect-[4/3.4] overflow-hidden bg-cream-alt">
                  <Image
                    src={ENHANCED[room.image] ?? room.image}
                    alt={room.alt}
                    fill
                    sizes="(max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#fffdf7]/90 px-2 py-1 text-[11px] font-semibold text-emerald shadow-sm sm:left-3 sm:top-3 sm:px-2.5 sm:text-xs">
                    {ac ? <Snowflake className="h-3 w-3" aria-hidden="true" /> : <Wind className="h-3 w-3" aria-hidden="true" />}
                    {ac ? "AC" : "Non-AC"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-3 sm:p-5">
                  <h3 className="font-serif text-xl font-semibold leading-tight text-ink sm:text-2xl">
                    <Link href={`/rooms/${room.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-gold">
                      {room.name}
                    </Link>
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/70 sm:text-sm">
                    <Users className="h-3.5 w-3.5 shrink-0 text-gold-dark" aria-hidden="true" />
                    {room.guests}
                  </p>
                  <div className="mt-auto flex items-end justify-between gap-2 border-t border-dashed border-gold/35 pt-3 sm:pt-4">
                    <p className="leading-none">
                      <span className="font-serif text-xl font-semibold text-emerald sm:text-2xl">{room.priceNight}</span>
                      <span className="ml-1 text-[11px] text-ink/70 sm:text-xs">/ night</span>
                    </p>
                    <Link
                      href={`/booking?room=${room.slug}`}
                      aria-label={`Book ${room.name}`}
                      className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald text-cream-light transition-colors hover:bg-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:h-10 sm:w-10"
                    >
                      <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
              </Reveal>
              </motion.li>
            );
          })}
          </AnimatePresence>
        </motion.ul>
        </MotionConfig>

        <div className="mt-10 flex justify-center">
          <Link
            href="/rooms"
            className="group inline-flex items-center gap-2 font-semibold text-emerald underline decoration-gold/60 decoration-2 underline-offset-[6px] transition-colors hover:decoration-emerald"
          >
            Compare every room in detail
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
