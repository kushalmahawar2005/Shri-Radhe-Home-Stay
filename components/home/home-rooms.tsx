"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  page = false,
}: {
  rooms: Room[];
  whatsappHref: string;
  telHref: string;
  /** Walk time saved in the admin panel. */
  walkTime?: string;
  /** Opens the /rooms page: the heading becomes the page's h1. */
  page?: boolean;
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
      <section id="rooms" aria-labelledby="rooms-heading" className="relative isolate overflow-x-clip bg-cream-light py-14 lg:py-16">

        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <InView>
            <HomeHeading
              className="max-w-none"
              id="rooms-heading"
              as={page ? "h1" : "h2"}
              hindi="राधे राधे · आपका स्वागत है"
              title={<RiseWords text={page ? "Rooms near Shrinathji Temple" : "Radha Krishna’s home"} />}
              titleClassName="text-[2.6rem] font-bold sm:text-[3.4rem] lg:text-[4rem]"
              dividerOnTop
              subtitle={
                <>
                <span className="whitespace-nowrap text-[15px] sm:hidden">
                  Geyser bath · Free WiFi · Free tea &amp; coffee
                </span>
                <span className="hidden sm:inline lg:whitespace-nowrap">
                  Every room has an attached bathroom with geyser, free WiFi, mineral
                  water and complimentary tea, coffee and milk.
                </span>
                </>
              }
            />
          </InView>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] xl:gap-10">
            {/* ── The list ── */}
            <div>
              {/* Toolbar: title and count, filter and sort. */}
              <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-gold/25 pb-4">
                <div>
                  <p className="font-serif text-[1.9rem] font-bold leading-tight text-ink">Rooms in Nathdwara</p>
                  <p className="mt-0.5 text-sm font-medium text-ink/80" aria-live="polite">
                    {shown.length} {shown.length === 1 ? "room" : "rooms"} found · {walkTime} to Shrinathji
                  </p>
                </div>
                <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:flex-wrap sm:justify-start sm:gap-2.5">
                  <div className="inline-flex shrink-0 rounded-full border border-ink/10 bg-white p-1" role="group" aria-label="Filter rooms">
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
                            on ? "text-cream-light" : "text-ink/75 hover:text-ink"
                          )}
                        >
                          {on ? (
                            <motion.span
                              layoutId="rooms-filter"
                              className="absolute inset-0 rounded-full bg-emerald"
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
                            <span className={cn("tabular-nums", on ? "text-cream-light/70" : "text-ink/50")}>{t.n}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {/* The select is invisible over its label, so phones can show a shorter one. */}
                  <label className="relative inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink/10 bg-white py-2 pl-3 pr-3.5 text-[13px] font-semibold text-ink/80 transition-colors focus-within:ring-2 focus-within:ring-gold hover:border-ink/25 sm:pr-4 sm:text-sm">
                    <ArrowUpDown className="pointer-events-none h-3.5 w-3.5 text-ink/60" aria-hidden="true" />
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

              <motion.ul layout className={cn("mt-6 gap-5", page ? "grid sm:grid-cols-2" : "flex flex-col")}>
                <AnimatePresence initial={false} mode="popLayout">
                  {shown.map((room, i) => {
                    // On the rooms page an odd last card takes the full width, laid out as a row.
                    const wide = page && shown.length % 2 === 1 && i === shown.length - 1;
                    return (
                    <motion.li
                      key={room.slug}
                      layout
                      className={page ? cn("h-full", wide && "sm:col-span-2") : undefined}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Reveal delay={Math.min(i, 3) * 90} duration={1000} className={page ? "h-full" : undefined}>
                        <RoomRow room={room} priority={i === 0} order={i} stacked={page && !wide} />
                      </Reveal>
                    </motion.li>
                    );
                  })}
                </AnimatePresence>
              </motion.ul>
            </div>

            {/* ── Side panel: what every room includes, the house timings and quick help. ── */}
            <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
              <Reveal variant="left" delay={150}>
                <div className="overflow-hidden rounded-[1.25rem] border border-gold/30 bg-[#FFFFFF] shadow-soft">
                  <p className="border-b border-gold/20 px-5 py-4 text-lg font-bold text-ink">Included with every room</p>
                  <ul className="divide-y divide-gold/15">
                    {INCLUDED.map((label) => (
                      <li key={label} className="flex items-center gap-3.5 px-5 py-3.5">
                        <AmenityIcon label={label} />
                        <span className="text-[0.95rem] font-medium text-ink/85">{label}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center gap-2 whitespace-nowrap border-t border-gold/20 bg-cream/60 px-5 py-3 text-sm text-ink/80">
                    <Clock className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    Check-in {siteConfig.checkInTime.replace(":00", "")} · Check-out {siteConfig.checkOutTime.replace(":00", "")}
                  </div>
                </div>
              </Reveal>

              <Reveal variant="left" delay={300}>
                <div className="relative overflow-hidden rounded-[1.25rem] bg-emerald p-6 text-cream-light shadow-card">
                  <div className="relative">
                    <p className="font-serif text-[1.65rem] font-bold">Need help choosing?</p>
                    <p className="mt-1.5 text-[0.95rem] font-medium leading-6 text-cream-light/90">Send your dates on WhatsApp. We reply in minutes.</p>
                    <div className="mt-5 flex flex-col gap-2.5">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative inline-flex items-center justify-center gap-2 rounded-full bg-[#F6D592] px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-[#F0C978] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-light"
                      >
                        <MessageCircle className="relative h-4 w-4" aria-hidden="true" />
                        <span className="relative">Chat on WhatsApp</span>
                      </a>
                      <a
                        href={telHref}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-cream-light/30 px-5 py-2.5 text-sm font-semibold text-cream-light transition-colors duration-300 hover:border-[#F6D592] hover:text-[#F6D592] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-light"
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

function RoomRow({
  room,
  priority,
  order = 0,
  stacked = false,
}: {
  room: Room;
  priority?: boolean;
  order?: number;
  /** Photo on top and details below, for the two-column grid on the rooms page. */
  stacked?: boolean;
}) {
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

  // A click anywhere on the card opens the room, except on its own links and
  // buttons, after a photo swipe, or while the guest is selecting text.
  const router = useRouter();
  const press = useRef<{ x: number; y: number } | null>(null);
  const href = `/rooms/${room.slug}`;
  function openRoom(e: React.MouseEvent<HTMLElement>) {
    if ((e.target as HTMLElement).closest("a, button")) return;
    const start = press.current;
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) return;
    if (window.getSelection()?.toString()) return;
    if (e.metaKey || e.ctrlKey) window.open(href, "_blank");
    else router.push(href);
  }

  return (
    <article
      ref={cardRef}
      onMouseEnter={() => {
        setHovered(true);
        router.prefetch(href);
      }}
      onMouseLeave={() => setHovered(false)}
      onPointerDownCapture={(e) => (press.current = { x: e.clientX, y: e.clientY })}
      onClick={openRoom}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-[1.25rem] border border-[#eadfc6] bg-[#FFFFFF] shadow-[0_14px_34px_-26px_rgba(43,26,22,0.5)]",
        stacked ? "flex h-full flex-col" : "grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]"
      )}>
      {/* Photos: cross-fade on their own, or with the dots or a swipe. */}
      <div
        className={cn(
          "relative touch-pan-y select-none overflow-hidden bg-cream-alt",
          stacked ? "aspect-[4/3]" : "aspect-[5/4] sm:aspect-auto sm:min-h-[15rem]"
        )}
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
                  "object-cover",
                  peeking ? "opacity-100 transition-transform duration-700" : "transition-[opacity,transform] duration-700 ease-in-out",
                  i === photo || peeking ? "opacity-100" : "opacity-0"
                )}
              />
            </motion.div>
          );
        })}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#08140f]/45 to-transparent" aria-hidden="true" />

        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur">
          {ac ? <Snowflake className="h-3 w-3" aria-hidden="true" /> : <Wind className="h-3 w-3" aria-hidden="true" />}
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
      <div className={stacked ? "flex flex-1 flex-col" : "grid xl:grid-cols-[minmax(0,1fr)_auto]"}>
        <div className={cn("flex flex-col px-4 pb-3 pt-4", stacked ? "sm:px-5 sm:pb-4 sm:pt-4" : "sm:p-6")}>
          <h3 className="font-serif text-[1.6rem] sm:text-[1.85rem] font-bold leading-tight text-ink">
            <Link
              href={`/rooms/${room.slug}`}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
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

          <div className={cn("relative my-4 hidden h-px", !stacked && "sm:block")}>
            <span className="absolute inset-0 border-t border-dashed border-gold/35" aria-hidden="true" />
          </div>

          <ul className={cn("hidden flex-col gap-2.5", !stacked && "sm:flex")}>
            {features.map((feature) => {
              return (
                <li
                  key={feature}
                  className="flex items-center gap-2.5 text-[0.95rem] text-ink/80"
                >
                  <AmenityIcon label={feature} size="sm" />
                  {feature}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Price column: a gold rule on its left on wide screens, a top rule on narrow ones. */}
        <div
          className={cn(
            "flex flex-col gap-3 border-t border-gold/20 bg-cream/40 px-4 py-3.5",
            stacked ? "mt-auto sm:px-5 sm:py-4" : "sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:p-6 xl:w-[13.5rem] xl:flex-col xl:items-end xl:justify-end xl:border-l xl:border-t-0 xl:bg-transparent"
          )}
        >
          {/* Phones: price, "per night" and the advance on one line. */}
          <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1 text-left", !stacked && "sm:block xl:text-right")}>
            <OtaCompare slug={room.slug} priceNight={room.priceNight} compact className={cn("mb-1.5 w-full", !stacked && "xl:justify-end")} />
            <p className="text-[1.6rem] font-bold leading-none text-sindoor sm:text-[1.75rem]">{room.priceNight}</p>
            <p className={cn("text-xs font-medium text-ink/80", !stacked && "sm:mt-1")}>per night</p>
            <p className={cn("ml-auto inline-flex items-center gap-1 rounded-full bg-sindoor/[0.07] px-2.5 py-0.5 text-xs font-semibold text-sindoor-dark", !stacked && "sm:ml-0 sm:mt-2")}>
              ₹{siteConfig.advanceAmount} to confirm
            </p>
          </div>
          <div className={cn("grid grid-cols-2 gap-2", !stacked && "sm:flex sm:flex-col sm:items-stretch xl:w-full")}>
            <Link
              href={`/rooms/${room.slug}`}
              className="group/btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-emerald/70 px-4 py-2 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-[#F6E4E1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              View Details
              <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link
              href={`/booking?room=${room.slug}`}
              className="relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-emerald px-4 py-2 text-sm font-semibold text-cream-light transition-colors duration-300 hover:bg-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
            >
              <CalendarCheck className="relative h-4 w-4" aria-hidden="true" />
              <span className="relative">Book Now</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
