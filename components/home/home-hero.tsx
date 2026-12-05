"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ChevronDown, Search, Users } from "lucide-react";
import { guestOptions, siteConfig } from "@/lib/site-config";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { cn } from "@/lib/utils";

/**
 * The villa film: a 9:16 reel for phones, the 16:9 cut for wider screens.
 * Web encodes (720p H.264, ~1.7 Mbps, faststart) of the masters in /public:
 * about 6–8 MB each instead of 46–52 MB.
 */
const FILM = {
  wide: "/videos/villa-film-wide.mp4",
  reel: "/videos/villa-film-reel.mp4",
} as const;

/** True on Save-Data or a 2G/3G connection, where the film waits for the play button. */
function onSlowConnection() {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(conn?.saveData) || /2g|3g/.test(conn?.effectiveType ?? "");
}
const WIDE_QUERY = "(min-width: 768px)";

/** Shown at once (and kept as the LCP image) while the film loads, and in place of it for reduced motion. */
const POSTER = {
  src: "/images/hero/villa-twilight.webp",
  mobile: "/images/hero/mobile/villa-twilight.webp",
  alt: "Shri Radha Villa Stay at dusk, a red Rajasthani building with lit jharokha balconies and diyas",
  position: "50% 30%",
} as const;

export function HomeHero({ fromRate, roomCount }: { fromRate: string | null; roomCount: number }) {
  const router = useRouter();
  // The film plays unless it is held on the poster or the hero is off screen.
  const [stopped, setStopped] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [filmSrc, setFilmSrc] = useState<string | null>(null);
  const [filmReady, setFilmReady] = useState(false);
  // The page itself has finished loading, so the film no longer competes with it.
  const [pageLoaded, setPageLoaded] = useState(false);
  // The film element is mounted (and downloading). Once on, it stays on.
  const [filmOn, setFilmOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState<string>("2 Adults");
  const videoRef = useRef<HTMLVideoElement>(null);

  // Gentle parallax as the hero scrolls away: the film sinks, the headline lifts and fades.
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [0, 110]);
  const headY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [0, -70]);
  const headOpacity = useTransform(scrollYProgress, [0, 0.55], reducedMotion ? [1, 1] : [1, 0]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(query.matches);
      // Reduced motion: hold on the poster.
      if (query.matches) setStopped(true);
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Pick the film for this screen only after mount, so a phone never downloads the wide cut (and vice versa).
  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const sync = () => setFilmSrc(query.matches ? FILM.wide : FILM.reel);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Wait for the page's own photos, fonts and scripts, then a quiet moment, before
  // fetching the film. On Save-Data or a slow connection, hold on the poster.
  useEffect(() => {
    if (onSlowConnection()) setStopped(true);
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let cancel = () => {};
    const ready = () => {
      if (w.requestIdleCallback && w.cancelIdleCallback) {
        const id = w.requestIdleCallback(() => setPageLoaded(true), { timeout: 1500 });
        cancel = () => w.cancelIdleCallback!(id);
      } else {
        const id = window.setTimeout(() => setPageLoaded(true), 300);
        cancel = () => window.clearTimeout(id);
      }
    };
    if (document.readyState === "complete") ready();
    else window.addEventListener("load", ready, { once: true });
    return () => {
      window.removeEventListener("load", ready);
      cancel();
    };
  }, []);

  // Mount the film once the page has loaded, unless it is held on the poster.
  useEffect(() => {
    if (pageLoaded && !stopped && !offscreen) setFilmOn(true);
  }, [pageLoaded, stopped, offscreen]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !filmSrc || !filmOn) return;
    video.muted = true;
    if (stopped || offscreen) {
      video.pause();
    } else {
      // Autoplay can still be refused (e.g. iOS Low Power Mode): stay on the poster.
      video.play().catch(() => setStopped(true));
    }
  }, [filmSrc, filmOn, stopped, offscreen]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const io = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    io.observe(frame);
    return () => io.disconnect();
  }, []);

  // Phones get the portrait version of the poster; wider screens the landscape one.
  const posterShared = { alt: POSTER.alt, fill: true, sizes: "100vw", priority: true };
  const { props: { srcSet: wideSrcSet } } = getImageProps({ ...posterShared, src: POSTER.src });
  const { props: narrowPoster } = getImageProps({ ...posterShared, src: POSTER.mobile });

  function search(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (checkIn) params.set("checkin", checkIn);
    if (checkOut) params.set("checkout", checkOut);
    params.set("guests", guests);
    router.push(`/booking?${params.toString()}`);
  }

  return (
    // Pulled up under the sticky header (72px + 1px border), which turns transparent over the photo on this page.
    <section id="home" aria-labelledby="hero-heading" className="relative -mt-[73px] overflow-x-clip bg-cream-light pb-6 lg:pb-10">
      <div>
        {/* ── Film, edge to edge ── */}
        <div className="relative">
          <div
            ref={frameRef}
            className="relative h-[calc(100svh-200px)] min-h-[430px] select-none overflow-hidden bg-emerald-dark sm:h-[calc(100svh-56px)] sm:min-h-[600px]"
            role="region"
            aria-label="A short film of Shri Radha Villa Stay"
          >
            <motion.div className="absolute inset-0" style={{ y: photoY, willChange: "transform" }}>
              <picture>
                <source media={WIDE_QUERY} srcSet={wideSrcSet} sizes="100vw" />
                {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
                <img
                  {...narrowPoster}
                  draggable={false}
                  style={{ ...narrowPoster.style, objectPosition: POSTER.position }}
                  className="object-cover max-md:!object-center"
                />
              </picture>
              {filmSrc && filmOn ? (
                <video
                  ref={videoRef}
                  key={filmSrc}
                  src={filmSrc}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  aria-hidden="true"
                  onPlaying={() => setFilmReady(true)}
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out",
                    filmReady ? "opacity-100" : "opacity-0"
                  )}
                />
              ) : null}
            </motion.div>

            {/* Cinematic grade: soft vignette at the edges, clear centre so the room stays visible. */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_75%_at_50%_45%,transparent_55%,rgba(8,20,15,0.55)_100%)]" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#0a1a13]/70 via-[#0a1a13]/30 to-transparent" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-[#0a1a13]/80 via-[#0a1a13]/25 to-transparent" aria-hidden="true" />

            {/* Heading kept for search engines and screen readers; the photos speak on screen. */}
            <h1 id="hero-heading" className="sr-only">
              Shri Radha Villa Stay — AC &amp; non-AC family rooms an 8-minute walk from Shrinathji Temple, Nathdwara
            </h1>

            {/* Bottom bar: room panel on the left, photo strip on the right. Kept clear of the booking card. */}
            <motion.div
              className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1360px] items-end justify-between gap-6 px-4 pb-14 sm:px-10 sm:pb-24"
              style={{ y: headY, opacity: headOpacity, willChange: "transform, opacity" }}
            >
              {/* Caption: minimal, no box — just the name and two links. */}
              <div className="w-full max-w-[36rem] text-[#fff8ea]">
                <div className="home-fade-in">
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#f1d58c] [text-shadow:0_1px_8px_rgba(8,20,15,0.6)]">
                    Nathdwara, Rajasthan
                  </p>
                  <p className="mt-1 font-serif text-[2rem] font-semibold leading-[1.05] [text-shadow:0_2px_18px_rgba(8,20,15,0.55)] sm:text-[3rem]">
                    Shri Radha Villa Stay
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-5">
                  <Link
                    href="/gallery"
                    className="group/cta inline-flex items-center gap-1.5 border-b border-[#f1d58c]/70 pb-0.5 text-sm font-medium text-[#fff8ea] transition-colors hover:border-[#f1d58c] hover:text-[#f1d58c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    See all photos
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/cta:translate-x-0.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/rooms"
                    className="text-sm font-semibold text-white/90 [text-shadow:0_1px_8px_rgba(8,20,15,0.6)] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    All {roomCount} rooms
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ── Booking card ── */}
        <form
          id="home-booking"
          onSubmit={search}
          aria-label="Check room availability"
          className="home-card-in group/form relative z-10 mx-3 -mt-10 max-w-4xl sm:mx-5 md:mx-auto [animation-delay:350ms] rounded-[1.25rem] border border-gold/35 bg-[#fffdf7] p-3 shadow-[0_24px_50px_-28px_rgba(30,60,45,0.45)] transition-[box-shadow,border-color,transform] duration-500 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_32px_60px_-28px_rgba(30,60,45,0.55)] focus-within:border-gold/70 sm:-mt-16 sm:p-4 md:grid md:grid-cols-[1.6fr_1fr_auto] md:items-end md:gap-3"
        >
          <div className="home-field-in relative z-20 [animation-delay:500ms] transition-transform duration-300 hover:-translate-y-0.5 [&_svg]:transition-transform [&_svg]:duration-300 [&:hover_svg]:-rotate-12 [&:hover_svg]:scale-110">
            <span className="mb-1.5 hidden text-[0.95rem] font-semibold text-ink/85 md:block">Your dates</span>
            <DateRangePicker
              checkIn={checkIn}
              checkOut={checkOut}
              onChange={(ci, co) => {
                setCheckIn(ci);
                setCheckOut(co);
              }}
              size="lg"
            />
          </div>

          <label className="home-field-in group/guests mt-3 flex flex-col gap-1.5 transition-transform duration-300 [animation-delay:600ms] hover:-translate-y-0.5 md:mt-0">
            <span className="hidden text-[0.95rem] font-semibold text-ink/85 md:block">Guests</span>
            <span className="relative">
              <Users className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gold-dark transition-transform duration-300 group-hover/guests:scale-110 group-focus-within/guests:scale-110" aria-hidden="true" />
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                aria-label="Guests"
                className="h-16 w-full appearance-none rounded-lg border border-gold/40 bg-cream-light pl-11 pr-10 text-base font-medium text-ink transition-colors hover:border-gold hover:bg-[#fff8e8] hover:shadow-[0_8px_20px_-14px_rgba(168,132,47,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold md:text-[1.05rem]"
              >
                {guestOptions.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/75 transition-transform duration-300 group-hover/guests:translate-y-[-30%] group-focus-within/guests:rotate-180" aria-hidden="true" />
            </span>
          </label>

          <button
            type="submit"
            className="home-field-in group/btn relative mt-3 inline-flex h-16 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-emerald px-7 transition-[transform,box-shadow,background-color] duration-300 [animation-delay:700ms] hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-12px_rgba(30,74,60,0.7)] active:translate-y-0 active:scale-[0.98] text-[0.95rem] font-semibold uppercase tracking-wide text-cream-light shadow-soft transition-colors hover:bg-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 md:mt-0 md:w-auto"
          >
            <span className="home-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent" aria-hidden="true" />
            <Search className="relative h-4 w-4 group-hover/btn:animate-[ui-wiggle_0.6s_ease-in-out]" aria-hidden="true" />
            <span className="relative">Check Availability</span>
          </button>
        </form>

        {/* ── Stay facts ── */}
        <dl className="mx-3 mt-5 grid max-w-4xl sm:mx-5 md:mx-auto grid-cols-4 divide-x divide-gold/30 rounded-xl bg-[#f6e9d2] py-3 text-center sm:mt-6 sm:py-4">
          {[
            ["8 min", "walk to Shrinathji"],
            [`${roomCount} rooms`, "AC & non-AC"],
            [fromRate ?? "Direct", fromRate ? "from, per night" : "booking, no commission"],
            [siteConfig.checkInTime.replace(":00", ""), "check-in"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse justify-end px-1">
              <dt className="mt-0.5 text-xs font-medium leading-tight text-ink/80 sm:text-sm">{label}</dt>
              <dd className="text-lg font-bold leading-tight text-emerald sm:text-[1.6rem]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
