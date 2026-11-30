"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronDown, MapPin, Pause, Play, Search, Users } from "lucide-react";
import { guestOptions, siteConfig } from "@/lib/site-config";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { KadambaBranch } from "@/components/home/ornaments";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

/** Property photographs supplied by the owners. The first is the LCP image. */
const SLIDES = [
  {
    src: "/images/building.jpg",
    label: "The villa, Nathdwara",
    alt: "Front of Shri Radha Villa Stay, a red Rajasthani building with carved jharokha balconies",
    position: "50% 40%",
  },
  {
    src: "/images/rooms/makhan-chor/01.webp",
    label: "Makhan Chor room",
    alt: "Makhan Chor room with two double beds",
    position: "50% 55%",
  },
  {
    src: "/images/rooms/common-space/01.webp",
    label: "Entrance hallway",
    alt: "Hallway with hand-painted borders, brass lanterns and a chequered marble floor",
    position: "50% 45%",
  },
  {
    src: "/images/rooms/radhika-rajkunj/03.webp",
    label: "Radhika Rajkunj room",
    alt: "Radhika Rajkunj room with two double beds",
    position: "50% 55%",
  },
  {
    src: "/images/rooms/kanupriya/02.webp",
    label: "Kanupriya room",
    alt: "Kanupriya room with colourful butterfly decor",
    position: "50% 55%",
  },
] as const;

const AUTOPLAY_MS = 6000;

export function HomeHero({ fromRate, roomCount }: { fromRate: string | null; roomCount: number }) {
  const router = useRouter();
  const [slide, setSlide] = useState(0);
  const [seen, setSeen] = useState(() => new Set([0, 1]));
  // Three independent reasons to hold the slideshow still: the reader chose
  // to stop it, the pointer or keyboard focus is on it, or it is off screen.
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const paused = stopped || hovered || focused || offscreen;
  const [reducedMotion, setReducedMotion] = useState(false);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState<string>("2 Adults");
  const count = SLIDES.length;

  // Gentle parallax as the hero scrolls away: the photo sinks, the headline lifts and fades.
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [0, 110]);
  const headY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [0, -70]);
  const headOpacity = useTransform(scrollYProgress, [0, 0.55], reducedMotion ? [1, 1] : [1, 0]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const seenRef = useRef(seen);
  seenRef.current = seen;
  const go = useCallback(
    (i: number) => {
      const target = (i + count) % count;
      const mounted = seenRef.current.has(target);
      setSeen((prev) => new Set(prev).add(target).add((target + 1) % count));
      if (mounted) {
        setSlide(target);
      } else {
        // A freshly inserted image has no "before" style to transition from:
        // let it mount at opacity 0 first, then fade it in on a later frame.
        requestAnimationFrame(() => requestAnimationFrame(() => setSlide(target)));
      }
    },
    [count]
  );

  // Once the first photo is in, mount the rest (hidden) so they load ahead of any jump.
  const mountAll = useCallback(() => {
    window.setTimeout(() => setSeen(new Set(SLIDES.map((_, i) => i))), 1200);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = window.setTimeout(() => go(slide + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [slide, paused, reducedMotion, go]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const io = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    io.observe(frame);
    return () => io.disconnect();
  }, []);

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
    <section id="home" aria-labelledby="hero-heading" className="relative -mt-[73px] overflow-x-clip bg-cream-light pb-6 sm:pb-10">
      <div>
        {/* ── Photograph, edge to edge ── */}
        <div
          className="relative"
          // A tap fires compatibility mouse events and leaves focus on the dot, so only a
          // real mouse hover or keyboard focus (:focus-visible) holds the slideshow.
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
          onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
          }}
        >
          <div
            ref={frameRef}
            className="relative h-[82svh] min-h-[540px] overflow-hidden bg-emerald-dark sm:h-[calc(100svh-56px)] sm:min-h-[600px]"
            role="region"
            aria-roledescription="carousel"
            aria-label="Photos of Shri Radha Villa Stay"
          >
            <motion.div className="absolute inset-x-0 -top-[12%] bottom-0" style={{ y: photoY, willChange: "transform" }}>
            {SLIDES.map((photo, i) => {
              if (!seen.has(i)) return null;
              const active = i === slide;
              return (
                <Image
                  key={photo.src}
                  src={photo.src}
                  alt={active ? photo.alt : ""}
                  aria-hidden={!active}
                  fill
                  priority={i === 0}
                  onLoad={i === 0 ? mountAll : undefined}
                  sizes="100vw"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  style={{ objectPosition: photo.position }}
                  className={cn(
                    "object-cover transition-[opacity,transform] ease-[cubic-bezier(0.16,1,0.3,1)]",
                    active
                      ? "scale-100 opacity-100 [transition-duration:1000ms,8000ms]"
                      : "scale-[1.05] opacity-0 [transition-delay:0ms,1000ms] [transition-duration:1000ms,0ms]"
                  )}
                />
              );
            })}
            </motion.div>

            {/* Shade for the headline above and the caption below. */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(12,28,21,0.78)_0%,rgba(12,28,21,0.42)_22%,rgba(18,38,29,0.18)_48%,rgba(18,38,29,0.05)_62%,rgba(18,38,29,0.55)_100%)]" aria-hidden="true" />

            {/* A soft pool of shade behind the headline keeps it legible on any photo. */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_42%_at_50%_44%,rgba(12,28,21,0.62),transparent_80%)]" aria-hidden="true" />

            {/* An even tint over every photo: the red facade is bright and busy. */}
            <div className="pointer-events-none absolute inset-0 bg-[#0e2018]/30" aria-hidden="true" />

            {/* Headline */}
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center px-5 pb-28 pt-[72px] text-center sm:pb-36"
              style={{ y: headY, opacity: headOpacity, willChange: "transform, opacity" }}
            >
              <h1
                id="hero-heading"
                className="mx-auto max-w-5xl text-balance font-serif text-[2.7rem] font-semibold leading-[1.02] tracking-[-0.025em] text-[#fff8ea] [text-shadow:0_2px_24px_rgba(10,25,18,0.45)] sm:text-[3.9rem] md:text-[4.8rem] xl:text-[5.4rem]"
              >
                {/* Each line rises out of its own mask on load. */}
                <span className="block overflow-hidden pb-[0.08em]">
                  <span className="home-rise">Stay close to Shrinathji.</span>
                </span>
                <span className="block overflow-hidden pb-[0.12em]">
                  <span className="home-rise mt-1 font-medium italic text-[#f1d58c] [animation-delay:140ms]">Feel at home in Nathdwara.</span>
                </span>
              </h1>
              <p className="home-fade-in mx-auto mt-4 inline-block [animation-delay:420ms] max-w-[22rem] text-pretty rounded-2xl bg-[#10241b]/60 px-4 py-1.5 text-[0.92rem] font-medium leading-6 text-[#fff8ea] sm:max-w-none sm:rounded-full sm:px-5 sm:text-base">
                An 8&#8209;minute walk to the temple · AC&nbsp;&amp;&nbsp;non&#8209;AC family&nbsp;rooms
              </p>
            </motion.div>

            {/* Caption + slide picker (kept clear of the booking card that overlaps the photo) */}
            <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1360px] items-end justify-between gap-3 px-4 pb-14 sm:px-8 sm:pb-20">
              <div className="flex items-center gap-1">
                {!reducedMotion ? (
                  <button
                    type="button"
                    onClick={() => setStopped((v) => !v)}
                    aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
                    className="mr-1 grid h-8 w-8 place-items-center rounded-full bg-[#12261d]/55 text-white backdrop-blur-sm transition-colors hover:bg-[#12261d]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    {stopped ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
                  </button>
                ) : null}
              <div className="flex items-center" role="group" aria-label="Choose a photo">
                {SLIDES.map((photo, i) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show photo: ${photo.label}`}
                    aria-current={i === slide ? "true" : undefined}
                    className="grid h-8 min-w-6 place-items-center px-1 focus-visible:rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    <span
                      className={cn(
                        "block h-1.5 rounded-full transition-all duration-300",
                        i === slide ? "w-6 bg-[#f1d58c]" : "w-1.5 bg-white/60 hover:bg-white"
                      )}
                    />
                  </button>
                ))}
              </div>
              </div>
              <p
                className="flex items-center gap-1.5 rounded-full bg-[#12261d]/60 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm sm:text-sm"
                aria-live={paused || reducedMotion ? "polite" : "off"}
              >
                <MapPin className="h-3.5 w-3.5 text-[#f1d58c]" aria-hidden="true" />
                {SLIDES[slide].label}
              </p>
            </div>
          </div>

          {/* A kadamba branch leans in from the right edge, just below the header. */}
          <div className="pointer-events-none absolute right-0 top-[64px] w-[150px] -scale-x-100 sm:w-[260px] lg:top-[70px] lg:w-[340px]">
            <KadambaBranch priority className="home-sway w-full drop-shadow-[0_6px_10px_rgba(10,20,14,0.35)]" />
          </div>
        </div>

        {/* ── Booking card ── */}
        <form
          id="home-booking"
          onSubmit={search}
          aria-label="Check room availability"
          className="home-fade-in relative z-10 mx-3 -mt-10 max-w-4xl sm:mx-5 md:mx-auto [animation-delay:300ms] rounded-[1.25rem] border border-gold/35 bg-[#fffdf7] p-3 shadow-[0_24px_50px_-28px_rgba(30,60,45,0.45)] sm:-mt-16 sm:p-4 md:grid md:grid-cols-[1.6fr_1fr_auto] md:items-end md:gap-3"
        >
          <div>
            <span className="mb-1.5 hidden text-xs font-semibold text-ink/70 md:block">Your dates</span>
            <DateRangePicker
              checkIn={checkIn}
              checkOut={checkOut}
              onChange={(ci, co) => {
                setCheckIn(ci);
                setCheckOut(co);
              }}
            />
          </div>

          <label className="mt-3 flex flex-col gap-1.5 md:mt-0">
            <span className="hidden text-xs font-semibold text-ink/70 md:block">Guests</span>
            <span className="relative">
              <Users className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-dark" aria-hidden="true" />
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                aria-label="Guests"
                className="h-[3.6rem] w-full appearance-none rounded-lg border border-gold/40 bg-cream-light pl-11 pr-10 text-base font-medium text-ink transition-colors hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold md:text-sm"
              >
                {guestOptions.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" aria-hidden="true" />
            </span>
          </label>

          <button
            type="submit"
            className="mt-3 inline-flex h-[3.6rem] w-full items-center justify-center gap-2 rounded-lg bg-emerald px-7 text-[0.95rem] font-semibold uppercase tracking-wide text-cream-light shadow-soft transition-colors hover:bg-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 md:mt-0 md:w-auto"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Check Availability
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
            <div key={label} className="flex flex-col-reverse px-1">
              <dt className="mt-0.5 text-[11px] leading-tight text-ink/70 sm:text-sm">{label}</dt>
              <dd className="font-serif text-lg font-semibold leading-tight text-[#9a5b2a] sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
