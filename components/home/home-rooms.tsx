"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpDown,
  BedDouble,
  CalendarCheck,
  Check,
  ChevronRight,
  Clock,
  Coffee,
  MessageCircle,
  Phone,
  ShowerHead,
  Snowflake,
  Users,
  Wifi,
  Wind,
} from "lucide-react";
import { siteConfig, type Room } from "@/lib/site-config";
import { HomeHeading } from "@/components/home/home-heading";
import { AmenityIcon } from "@/components/amenity-icon";
import { OtaCompare } from "@/components/ota-compare";
import { InView, Reveal, RiseWords } from "@/components/home/motion";
import { BLUR_DATA_URL, cn } from "@/lib/utils";
import { useSwipeSlides } from "@/lib/use-swipe";

const ENHANCED: Record<string, string> = {
  "/images/01.jpg": "/images/room-deluxe-enhanced.webp",
  "/images/r1.jpg": "/images/room-family-enhanced.webp",
  "/images/c1.jpg": "/images/room-premium-enhanced.webp",
};

type Filter = "all" | "ac" | "non-ac";
type Sort = "high" | "low";

const isAc = (room: Room) => room.features.some((f) => f.trim().toLowerCase() === "ac");
const priceOf = (room: Room) => Number(room.priceNight.replace(/[^\d]/g, "")) || 0;

/** Included with every room, shown in the side panel. */
const INCLUDED = ["Attached bathroom with geyser", "Free WiFi", "Tea, coffee & milk", "Mineral water"];

export function HomeRooms({
  rooms,
  whatsappHref,
  telHref,
  walkTime = siteConfig.templeWalkTime,
}: {
  rooms: Room[];
  whatsappHref: string;
  telHref: string;
  /** Walk time saved in the admin panel. */
  walkTime?: string;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("high");
  const acCount = rooms.filter(isAc).length;

  const shown = useMemo(() => {
    const list = rooms.filter((r) => (filter === "all" ? true : filter === "ac" ? isAc(r) : !isAc(r)));
    return [...list].sort((a, b) => (sort === "high" ? priceOf(b) - priceOf(a) : priceOf(a) - priceOf(b)));
  }, [rooms, filter, sort]);

  const tabs: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "All rooms", n: rooms.length },
    { id: "ac", label: "AC", n: acCount },
    { id: "non-ac", label: "Non-AC", n: rooms.length - acCount },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section id="rooms" aria-labelledby="rooms-heading" className="relative isolate overflow-x-clip bg-cream-light py-16 lg:py-24">
        {/* Backdrop: a faint drifting jaali and two slow gold glows. */}
        <div className="heritage-wash pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_50%_20%,black,transparent_70%)]" aria-hidden="true" />
        <div className="home-aura pointer-events-none absolute -right-40 bottom-10 -z-10 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(224,199,126,0.22),transparent)] [animation-delay:-7s]" aria-hidden="true" />

        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <InView>
            <HomeHeading
              className="max-w-none"
              id="rooms-heading"
              hindi="राधे राधे · आपका स्वागत है"
              title={<RiseWords text="Radha Krishna’s home" />}
              titleClassName="text-[2.6rem] font-bold sm:text-[3.4rem] lg:text-[4rem]"
              dividerOnTop
              subtitle={
                <>
                <span className="whitespace-nowrap text-[15px] sm:hidden">
                  <span className="home-mark">Geyser bath</span> · Free WiFi · <span className="home-mark">Free tea &amp; coffee</span>
                </span>
                <span className="hidden sm:inline lg:whitespace-nowrap">
                  Every room has an <span className="home-mark">attached bathroom with geyser</span>, free WiFi, mineral
                  water and <span className="home-mark">complimentary tea, coffee and milk</span>.
                </span>
                </>
              }
            />
          </InView>

          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] xl:gap-10">
            {/* ── The list ── */}
            <div>
              {/* Toolbar: title and count, filter and sort. */}
              <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-gold/25 pb-4">
                <div>
                  <p className="font-serif text-[1.9rem] font-bold leading-tight text-emerald">Rooms in Nathdwara</p>
                  <p className="mt-0.5 text-sm font-medium text-ink/80" aria-live="polite">
                    {shown.length} {shown.length === 1 ? "room" : "rooms"} found · {walkTime} to Shrinathji
                  </p>
                </div>
                <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:flex-wrap sm:justify-start sm:gap-2.5">
                  <div className="inline-flex shrink-0 rounded-full border border-gold/40 bg-cream/80 p-1 shadow-soft backdrop-blur" role="group" aria-label="Filter rooms">
                    {tabs.map((t) => {
                      const on = filter === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setFilter(t.id)}
                          aria-pressed={on}
                          className={cn(
                            "relative rounded-full px-2.5 py-1.5 text-[13px] font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:px-4 sm:text-sm",
                            on ? "text-cream-light" : "text-ink/75 hover:text-emerald"
                          )}
                        >
                          {on ? (
                            <motion.span
                              layoutId="rooms-filter"
                              className="absolute inset-0 rounded-full bg-emerald shadow-[0_8px_18px_-8px_rgba(30,74,60,0.7)]"
                              transition={{ type: "spring", stiffness: 380, damping: 32 }}
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="relative">
                            {t.id === "all" ? (
                              <>
                                <span className="sm:hidden">All</span>
                                <span className="hidden sm:inline">{t.label}</span>
                              </>
                            ) : (
                              t.label
                            )}{" "}
                            <span className={cn("tabular-nums", on ? "text-[#f1d58c]" : "text-ink/75")}>{t.n}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {/* The select is invisible over its label, so phones can show a shorter one. */}
                  <label className="relative inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold/40 bg-cream/80 py-2 pl-3 pr-3.5 text-[13px] font-semibold text-ink/80 shadow-soft transition-colors focus-within:ring-2 focus-within:ring-gold hover:border-gold sm:pr-4 sm:text-sm">
                    <ArrowUpDown className="pointer-events-none h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                    <span aria-hidden="true" className="sm:hidden">Price {sort === "high" ? "↓" : "↑"}</span>
                    <span aria-hidden="true" className="hidden sm:inline">{sort === "high" ? "Price: High to Low" : "Price: Low to High"}</span>
                    <span className="sr-only">Sort rooms</span>
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value as Sort)}
                      className="absolute inset-0 cursor-pointer appearance-none rounded-full opacity-0 focus-visible:outline-none"
                    >
                      <option value="high">Price: High to Low</option>
                      <option value="low">Price: Low to High</option>
                    </select>
                  </label>
                </div>
              </Reveal>

              <motion.ul layout className="mt-6 flex flex-col gap-5">
                <AnimatePresence initial={false} mode="popLayout">
                  {shown.map((room, i) => (
                    <motion.li
                      key={room.slug}
                      layout
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Reveal delay={Math.min(i, 3) * 90} duration={1000}>
                        <RoomRow room={room} priority={i === 0} order={i} />
                      </Reveal>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            </div>

            {/* ── Side panel: what every room includes, the house timings and quick help. ── */}
            <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
              <Reveal variant="left" delay={150}>
                <div className="overflow-hidden rounded-[1.25rem] border border-gold/30 bg-[#fffdf8] shadow-soft">
                  <p className="border-b border-gold/20 px-5 py-4 text-lg font-bold text-emerald">Included with every room</p>
                  <ul className="divide-y divide-gold/15">
                    {INCLUDED.map((label) => (
                      <li key={label} className="group flex items-center gap-3.5 px-5 py-3.5 transition-colors duration-300 hover:bg-gold/[0.06]">
                        <AmenityIcon label={label} />
                        <span className="text-[0.95rem] font-medium text-ink/85">{label}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center gap-2 border-t border-gold/20 bg-cream/60 px-5 py-3 text-sm text-ink/80">
                    <Clock className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    Check-in {siteConfig.checkInTime} · Check-out {siteConfig.checkOutTime}
                  </div>
                </div>
              </Reveal>

              <Reveal variant="left" delay={300}>
                <div className="relative overflow-hidden rounded-[1.25rem] bg-emerald p-6 text-cream-light shadow-card">
                  <div className="heritage-wash pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />
                  <div className="home-aura pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(closest-side,rgba(241,213,140,0.35),transparent)]" aria-hidden="true" />
                  <div className="relative">
                    <p className="font-serif text-[1.65rem] font-bold">Need help choosing?</p>
                    <p className="mt-1.5 text-[0.95rem] font-medium leading-6 text-cream-light/90">Send your dates on WhatsApp. We reply in minutes.</p>
                    <div className="mt-5 flex flex-col gap-2.5">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ui-wiggle-on-hover group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-[#f1d58c] px-5 py-2.5 text-sm font-semibold text-emerald transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-light"
                      >
                        <span className="ui-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent" aria-hidden="true" />
                        <MessageCircle className="ui-wiggle relative h-4 w-4" aria-hidden="true" />
                        <span className="relative">Chat on WhatsApp</span>
                      </a>
                      <a
                        href={telHref}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-cream-light/30 px-5 py-2.5 text-sm font-semibold text-cream-light transition-colors duration-300 hover:border-[#f1d58c] hover:text-[#f1d58c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-light"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        Call us
                      </a>
                    </div>
                  </div>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

/** One room in the list: photo carousel, details, then price and actions. */
/** How long each room photo stays before the next one slides in. */
const PHOTO_INTERVAL_MS = 3500;

function RoomRow({ room, priority, order = 0 }: { room: Room; priority?: boolean; order?: number }) {
  const photos = useMemo(() => {
    const list = [ENHANCED[room.image] ?? room.image, ...room.gallery.filter((src) => src !== room.image)];
    return Array.from(new Set(list)).slice(0, 5);
  }, [room]);
  const [photo, setPhoto] = useState(0);
  const ac = isAc(room);
  const features = room.features.filter((f) => !/guest|adult/i.test(f) && f.trim().toLowerCase() !== "ac").slice(0, 3);
  const specs = [`Up to ${room.guests}`, room.bed, room.size].filter(Boolean);
  const swipe = useSwipeSlides({ count: photos.length, index: photo, onChange: setPhoto });

  // Photos move on by themselves while the card is on screen. They hold still
  // under the pointer or a finger, and for readers who prefer reduced motion.
  // Cards start out of step so the list never changes all at once.
  const cardRef = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => {
      io.disconnect();
      query.removeEventListener("change", sync);
    };
  }, []);
  const paused = photos.length < 2 || !onScreen || hovered || reducedMotion || swipe.dragging;
  useEffect(() => {
    if (paused) return;
    const delay = PHOTO_INTERVAL_MS + (photo === 0 ? (order % 4) * 700 : 0);
    const id = window.setTimeout(() => setPhoto((p) => (p + 1) % photos.length), delay);
    return () => window.clearTimeout(id);
  }, [paused, photo, order, photos.length]);

  return (
    <article
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative grid overflow-hidden rounded-[1.25rem] border border-[#eadfc6] bg-[#fffdf8] shadow-[0_14px_34px_-26px_rgba(47,42,31,0.5)] transition-[transform,box-shadow,border-color] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_30px_56px_-30px_rgba(30,74,60,0.45)] sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      {/* Photos: cross-fade on their own, or with the dots or a swipe. */}
      <div
        className="relative aspect-[5/4] touch-pan-y select-none overflow-hidden bg-cream-alt sm:aspect-auto sm:min-h-[15rem]"
        {...(photos.length > 1 ? swipe.handlers : {})}
      >
        {photos.map((src, i) => {
          const peeking = swipe.isPeeking(i);
          return (
            <motion.div
              key={src}
              className="absolute inset-0"
              style={swipe.slideStyle(i)}
            >
              <Image
                src={src}
                alt={i === photo ? room.alt : ""}
                aria-hidden={i !== photo}
                fill
                sizes="(max-width: 640px) 100vw, 360px"
                priority={priority && i === 0}
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                draggable={false}
                className={cn(
                  "object-cover group-hover:scale-[1.05]",
                  peeking ? "opacity-100 transition-transform duration-700" : "transition-[opacity,transform] duration-700 ease-in-out",
                  i === photo || peeking ? "opacity-100" : "opacity-0"
                )}
              />
            </motion.div>
          );
        })}
        <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform [transition-duration:1200ms] ease-out group-hover:translate-x-[480%]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#08140f]/45 to-transparent" aria-hidden="true" />

        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-emerald shadow-sm backdrop-blur">
          {ac ? <Snowflake className="h-3 w-3 transition-transform duration-700 group-hover:rotate-180" aria-hidden="true" /> : <Wind className="h-3 w-3" aria-hidden="true" />}
          {ac ? "AC" : "Non-AC"}
        </span>

        {photos.length > 1 ? (
          <>
            <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setPhoto(i)}
                  aria-label={`Show photo ${i + 1} of ${photos.length}`}
                  aria-current={i === photo}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light",
                    i === photo ? "w-5 bg-white" : "w-1.5 bg-white/55 hover:bg-white/90"
                  )}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      {/* Details and price. */}
      <div className="grid xl:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col px-4 pb-3 pt-4 sm:p-6">
          <h3 className="font-serif text-[1.6rem] sm:text-[1.85rem] font-bold leading-tight text-ink">
            <Link
              href={`/rooms/${room.slug}`}
              className="bg-[linear-gradient(90deg,#C7A24A,#f1d58c)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size,color] duration-500 hover:text-emerald group-hover:bg-[length:100%_2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {room.name}
            </Link>
          </h3>
          {room.tagline ? <p className="mt-0.5 text-sm font-medium text-ink/80">{room.tagline}</p> : null}
          <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.95rem] text-ink/80">
            {specs.map((spec, i) => (
              <span key={spec} className="inline-flex items-center gap-2">
                {i > 0 ? <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" /> : <Users className="h-[18px] w-[18px] shrink-0 text-gold-dark" aria-hidden="true" />}
                {spec}
              </span>
            ))}
          </p>

          <div className="relative my-4 hidden h-px sm:block">
            <span className="absolute inset-0 border-t border-dashed border-gold/35" aria-hidden="true" />
            <span className="absolute inset-y-0 left-0 w-0 bg-gold transition-[width] duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" aria-hidden="true" />
          </div>

          <ul className="hidden flex-col gap-2.5 sm:flex">
            {features.map((feature, i) => {
              return (
                <li
                  key={feature}
                  className="flex items-center gap-2.5 text-[0.95rem] text-ink/80 transition-transform duration-500 group-hover:translate-x-1"
                  style={{ transitionDelay: `${i * 60}ms` }}
                >
                  <AmenityIcon label={feature} size="sm" />
                  {feature}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Price column: a gold rule on its left on wide screens, a top rule on narrow ones. */}
        <div className="flex flex-col gap-3 border-t border-gold/20 bg-cream/40 px-4 py-3.5 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:p-6 xl:w-[13.5rem] xl:flex-col xl:items-end xl:justify-end xl:border-l xl:border-t-0 xl:bg-transparent">
          {/* Phones: price, "per night" and the advance on one line. */}
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-left sm:block xl:text-right">
            <OtaCompare slug={room.slug} priceNight={room.priceNight} compact className="mb-1.5 w-full xl:justify-end" />
            <p className="ui-text-sheen text-[1.6rem] font-bold leading-none text-emerald sm:text-[1.75rem]">{room.priceNight}</p>
            <p className="text-xs font-medium text-ink/80 sm:mt-1">per night</p>
            <p className="ml-auto inline-flex sm:ml-0 sm:mt-2 items-center gap-1 rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold-dark">
              ₹{siteConfig.advanceAmount} to confirm
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-col sm:items-stretch xl:w-full">
            <Link
              href={`/rooms/${room.slug}`}
              className="group/btn inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald/70 px-4 py-2 text-sm font-semibold text-emerald transition-colors duration-300 hover:bg-emerald hover:text-cream-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              View Details
              <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link
              href={`/booking?room=${room.slug}`}
              className="ui-wiggle-on-hover relative inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-full bg-emerald px-4 py-2 text-sm font-semibold text-cream-light shadow-[0_10px_20px_-12px_rgba(30,74,60,0.8)] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
            >
              <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-[520%]" aria-hidden="true" />
              <CalendarCheck className="ui-wiggle relative h-4 w-4" aria-hidden="true" />
              <span className="relative">Book Now</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
