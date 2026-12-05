"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarCheck, Footprints, MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/button";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

/** Property photographs supplied by the owners. The first one is the LCP image. */
const HERO_SLIDES = [
  {
    src: "/images/building.jpg",
    label: "The villa",
    alt: "Front of Shri Radha Villa Stay, a red Rajasthani building with carved jharokha balconies",
  },
  {
    src: "/images/rooms/common-space/01.webp",
    label: "Entrance hallway",
    alt: "Hallway with hand-painted borders, brass lanterns and a chequered marble floor",
  },
  {
    src: "/images/rooms/makhan-chor/01.webp",
    label: "Makhan Chor room",
    alt: "Makhan Chor room with two double beds",
  },
  {
    src: "/images/rooms/radhika-rajkunj/03.webp",
    label: "Radhika Rajkunj room",
    alt: "Radhika Rajkunj room with two double beds",
  },
  {
    src: "/images/rooms/kanupriya/02.webp",
    label: "Kanupriya room",
    alt: "Kanupriya room with colourful butterfly decor",
  },
  {
    src: "/images/rooms/madhuvan/03.webp",
    label: "Madhuvan room",
    alt: "Madhuvan room with two double beds and sunflower decor",
  },
] as const;

const AUTOPLAY_MS = 6000;

/** Jharokha-style arch: an elliptical crown over softly rounded feet. */
const ARCH = "50% 50% 1.75rem 1.75rem / 20% 20% 1.75rem 1.75rem";
const ARCH_OUTER = "50% 50% 2.25rem 2.25rem / 20% 20% 2.25rem 2.25rem";

/** "8619301401" → "86193 01401" so the number reads in two easy halves. */
function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "").slice(-10);
  return digits.length === 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : phone;
}

export function Hero({
  phone,
  telHref,
  whatsappHref,
}: {
  phone: string;
  telHref: string;
  whatsappHref: string;
}) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const count = HERO_SLIDES.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = window.setTimeout(() => setSlide((s) => (s + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [slide, paused, reducedMotion, count]);

  const go = useCallback((i: number) => setSlide((i + count) % count), [count]);

  const next = (slide + 1) % count;
  const current = HERO_SLIDES[slide];

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-[#fbf7ed]"
      aria-labelledby="hero-heading"
    >
      {/* Pichwai-inspired sunrise, birds and foliage wash across the top. */}
      <Image
        src="/images/nathdwara-watercolor.webp"
        alt=""
        aria-hidden="true"
        width={2172}
        height={724}
        priority
        className="hero-art-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-[150px] w-full object-cover object-top opacity-50 sm:h-[200px] lg:h-[210px] lg:opacity-40"
      />

      <div className="container relative grid grid-cols-[minmax(0,1fr)] gap-y-10 pb-12 pt-8 sm:pt-12 lg:min-h-[min(calc(100svh-72px),860px)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-14 lg:gap-y-8 lg:py-12 xl:gap-x-20">
        {/* ── Words + actions ── */}
        <div className="mx-auto max-w-xl animate-fade-up text-center lg:col-start-1 lg:row-start-2 lg:mx-0 lg:max-w-none lg:text-left">
          <h1
            id="hero-heading"
            className="text-balance font-serif text-[2.5rem] font-bold leading-[1.03] tracking-[-0.03em] text-emerald sm:text-[3.4rem] lg:text-[3.6rem] xl:text-[4rem]"
          >
            Stay close to Shrinathji.
            <span className="mt-1.5 block font-medium italic text-gold-dark">
              Feel at home in Nathdwara.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-[34rem] text-pretty text-base leading-7 text-ink/80 sm:text-[1.075rem] sm:leading-[1.75] lg:mx-0">
            A warm, family-friendly home stay for your Nathdwara visit — with
            comfortable AC &amp; non-AC rooms and an easy walk to the temple.
          </p>

          <div className="mx-auto mt-7 grid max-w-md grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:flex sm:max-w-none sm:justify-center lg:justify-start">
            <Button asChild variant="primary" size="lg" className="px-7">
              <Link href="/booking">
                <CalendarCheck aria-hidden="true" />
                Check Availability
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="bg-white/60 px-7">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                WhatsApp Us
              </a>
            </Button>
          </div>

          <p className="mt-4 text-sm text-ink/80">
            Prefer to talk?{" "}
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 font-semibold text-emerald underline decoration-gold/60 decoration-2 underline-offset-4 transition-colors hover:decoration-emerald focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              Call {formatPhone(phone)}
            </a>
          </p>
        </div>

        {/* ── Image area: real photos in a jharokha arch ── */}
        <div
          className="mx-auto w-full min-w-0 max-w-[34rem] animate-fade-up [animation-delay:120ms] lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:max-w-none lg:self-center"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
          }}
        >
          <figure className="relative" aria-roledescription="carousel" aria-label="Photos of Shri Radha Villa Stay">
            {/* Gold hairline echoing a Pichwai painting's border. */}
            <div
              className="pointer-events-none absolute -inset-2.5 border border-gold/50 sm:-inset-3"
              style={{ borderRadius: ARCH_OUTER }}
              aria-hidden="true"
            />

            <div
              className="relative aspect-[4/4.3] overflow-hidden bg-cream-alt shadow-[0_30px_60px_-30px_rgba(30,74,60,0.45)] sm:aspect-[5/4.6] lg:aspect-auto lg:h-[clamp(420px,calc(100svh-290px),600px)]"
              style={{ borderRadius: ARCH }}
            >
              {HERO_SLIDES.map((photo, i) => {
                const active = i === slide;
                // Mount the visible slide, the next one (preloads it) and keep
                // every slide that has been shown so cross-fades never flash.
                if (!active && i !== next && i > slide && i !== 0) return null;
                return (
                  <Image
                    key={photo.src}
                    src={photo.src}
                    alt={active ? photo.alt : ""}
                    aria-hidden={!active}
                    fill
                    priority={i === 0}
                    sizes="(max-width: 1024px) 92vw, 640px"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className={cn(
                      "object-cover transition-[opacity,transform] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                      active
                        ? "scale-100 opacity-100 [transition-duration:900ms,7000ms]"
                        : "scale-[1.045] opacity-0 [transition-duration:900ms,0ms] [transition-delay:0ms,900ms]"
                    )}
                  />
                );
              })}

              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#132a20]/80 via-[#132a20]/35 to-transparent"
                aria-hidden="true"
              />

              <figcaption
                className="absolute bottom-4 right-5 text-right text-white sm:bottom-5 sm:right-6"
                aria-live="polite"
              >
                <span className="block font-serif text-lg font-semibold leading-tight sm:text-xl">
                  {current.label}
                </span>
                <span className="text-xs font-medium tabular-nums text-white/80">
                  {slide + 1} of {count}
                </span>
              </figcaption>
            </div>

            {/* Temple distance — the main reason pilgrims choose us. */}
            <p className="absolute -bottom-5 left-4 flex items-center gap-2.5 rounded-full border border-gold/40 bg-cream-light py-2 pl-2 pr-4 text-sm font-semibold text-emerald shadow-card sm:left-6">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald text-cream-light">
                <Footprints className="h-4 w-4" aria-hidden="true" />
              </span>
              {siteConfig.templeWalkTime} to Shrinathji
            </p>
          </figure>

          {/* Thumbnails double as the carousel controls. */}
          <div
            className="-mx-5 mt-9 flex snap-x scroll-px-5 gap-2.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-6 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Choose a photo"
          >
            {HERO_SLIDES.map((photo, i) => {
              const active = i === slide;
              return (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show photo: ${photo.label}`}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "relative h-14 w-[4.6rem] shrink-0 snap-start overflow-hidden rounded-xl bg-cream-alt outline-none ring-offset-2 ring-offset-[#fbf7ed] transition-[opacity,box-shadow,transform] duration-200 focus-visible:ring-2 focus-visible:ring-gold sm:aspect-[4/3] sm:h-auto sm:w-full",
                    active
                      ? "opacity-100 ring-2 ring-emerald"
                      : "opacity-60 hover:-translate-y-0.5 hover:opacity-100"
                  )}
                >
                  <Image
                    src={photo.src}
                    alt=""
                    fill
                    sizes="88px"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
        {/* Stay timings — the one planning detail guests ask before booking. */}
        <dl className="mx-auto grid w-full max-w-sm animate-fade-up grid-cols-2 border-y border-gold/30 py-4 text-center [animation-delay:200ms] lg:col-start-1 lg:row-start-3 lg:mx-0 lg:max-w-[22rem] lg:text-left">
          <div className="px-2 lg:pl-0">
            <dt className="text-xs font-medium text-ink/80">Check-in</dt>
            <dd className="mt-0.5 font-serif text-lg font-semibold text-emerald sm:text-xl">{siteConfig.checkInTime}</dd>
          </div>
          <div className="border-l border-gold/25 px-2 lg:pl-6">
            <dt className="text-xs font-medium text-ink/80">Check-out</dt>
            <dd className="mt-0.5 font-serif text-lg font-semibold text-emerald sm:text-xl">{siteConfig.checkOutTime}</dd>
          </div>
        </dl>
      </div>

      <div
        className="pointer-events-none absolute bottom-0 left-1/2 h-px w-[min(88%,1100px)] -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/35 to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}
