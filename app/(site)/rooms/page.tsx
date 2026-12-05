import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, MessageCircle, Users, ArrowRight, CalendarCheck } from "lucide-react";
import { getRooms, getContact } from "@/lib/content-store";
import { breadcrumbSchema } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { Facilities } from "@/components/facilities";
import { Reveal } from "@/components/reveal";
import { BLUR_DATA_URL } from "@/lib/utils";
import { HeroArt } from "@/components/hero-art";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const rooms = await getRooms();
  return {
    title: "AC & Non-AC Rooms in Nathdwara Near Shrinathji Temple",
    description:
      `${rooms.length} AC and non-AC rooms at Shri Radha Villa Stay, Nathdwara — attached bathrooms with geyser, free tea & coffee, 24x7 hot water, free WiFi and free parking, an 8 minute walk from Shrinathji Temple. See per-night rates and book direct.`,
    keywords: [
      "AC rooms in Nathdwara",
      "rooms near Shrinathji Temple",
      "family room Nathdwara",
      "non AC rooms Nathdwara",
      "Nathdwara room booking",
      "budget rooms Nathdwara",
    ],
    alternates: { canonical: "/rooms/" },
  };
}

export default async function RoomsPage() {
  const [rooms, contact] = await Promise.all([getRooms(), getContact()]);
  return (
    <>
      <Schema
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Rooms", path: "/rooms" },
        ])}
      />

      {/* page header */}
      <section className="relative bg-cream-gradient pb-3 pt-5 sm:pb-5 sm:pt-7 lg:pt-14">
        {/* A tall lamp and garlands hanging from the top-left corner, behind the
            first room card; a peacock on the right. */}
        <HeroArt
          left={{ src: "/images/illustrations/rooms-lamp.webp", width: 490, height: 1200, className: "left-0 top-0 h-[calc(165%+2rem)] w-auto", sizes: "260px" }}
          right={{ src: "/images/illustrations/rooms-peacock.webp", width: 373, height: 840, className: "-bottom-6 right-0 h-[calc(100%-0.5rem)] w-auto" }}
        />
        <div className="container text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-cream-light/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Stay near Shrinathji
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-emerald sm:text-4xl md:text-5xl">AC &amp; Non-AC Rooms</h1>
          <p className="mt-1 text-sm font-medium leading-5 text-ink/85 sm:mt-2 sm:text-lg">{rooms.length} rooms, an 8-minute walk from Shrinathji Temple.</p>
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {["Attached bath", "Hot water", "Free WiFi", "Tea & coffee"].map((t) => (
              <li
                key={t}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald/15 bg-white/70 px-3 py-1 text-xs font-medium text-emerald shadow-sm"
              >
                <Check className="h-3.5 w-3.5" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* room rows */}
      <section className="bg-cream pb-8 pt-2 md:pt-4 lg:py-12">
        <div className="container grid grid-cols-2 gap-3 sm:gap-5 md:flex md:flex-col md:gap-5 lg:gap-8">
          {rooms.map((room, i) => (
            <Reveal
              key={room.slug}
              className={`group/card relative flex h-full min-w-0 flex-col overflow-hidden rounded-[1rem] border border-gold/30 bg-cream-light shadow-soft md:grid md:grid-cols-2 md:items-stretch md:gap-8 md:rounded-[2rem] md:border-gold/25 md:bg-white/75 md:p-4 md:shadow-soft md:backdrop-blur md:transition-all md:duration-500 md:hover:-translate-y-1 md:hover:border-gold/50 md:hover:shadow-card ${
                i % 2 === 1 ? "md:[&>figure]:order-2" : ""
              }`}
            >
              <figure className="group relative aspect-[4/3] shrink-0 overflow-hidden md:aspect-auto md:min-h-[18rem] md:rounded-[1.5rem]">
                <Image
                  src={room.image}
                  alt={room.alt}
                  fill
                  loading={i === 0 ? "eager" : "lazy"}
                  sizes="50vw"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="object-cover object-[center_65%] transition-transform duration-700 group-hover:scale-105 md:group-hover/card:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-black/45 via-transparent to-transparent md:block" />
                <span className="absolute left-4 top-4 hidden rounded-full bg-white/90 px-3 py-1 font-serif text-sm font-bold text-emerald shadow-sm backdrop-blur md:block">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="absolute right-4 top-4 hidden rounded-full bg-emerald/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cream-light shadow-sm backdrop-blur md:block">
                  {room.features[0]}
                </span>
                <span className="absolute bottom-4 left-4 hidden items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-ink shadow-sm backdrop-blur md:inline-flex">
                  <Users className="h-3.5 w-3.5 text-gold-dark" /> {room.guests}
                </span>
              </figure>

              <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4 md:justify-center md:px-2 md:py-4">
                <p className="hidden text-xs font-bold uppercase tracking-[0.18em] text-gold-dark md:block">
                  Room {String(i + 1).padStart(2, "0")}
                </p>
                <h2 className="font-serif text-xl font-bold leading-5 text-ink md:mt-1 md:text-4xl md:leading-tight">
                  {room.name}
                </h2>
                <p className="mt-2 text-xs font-semibold leading-4 text-gold-dark md:hidden">
                  <span>{room.features[0]} · </span>{room.guests}
                </p>
                <p className="mt-2 hidden text-lg font-medium text-ink/85 md:block">{room.tagline}</p>

                <ul className="mt-5 hidden flex-wrap gap-2 md:flex lg:grid lg:grid-cols-2">
                  {room.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 rounded-xl border border-gold/20 bg-cream/70 px-3 py-2 text-sm text-ink/80"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                        <Check className="h-4 w-4 text-emerald" strokeWidth={2.5} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>

                <div className="mt-2 md:mt-6 md:flex md:items-end md:justify-between md:border-t md:border-dashed md:border-gold/40 md:pt-5">
                  <p className="text-[11px] text-ink/80 md:text-sm">
                    <span className="hidden text-xs font-semibold uppercase tracking-wider text-ink/80 md:block">Starting from</span>
                    <span className="text-xl font-bold text-emerald md:text-3xl">
                      {room.priceNight}
                    </span>{" "}
                    / night
                  </p>
                  <span className="hidden rounded-full bg-emerald/10 px-3 py-1 text-xs font-semibold text-emerald md:inline-block">
                    Best rate · Book direct
                  </span>
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-3 pt-3 md:mt-5 md:pt-0">
                  <Button asChild variant="primary" size="sm" className="h-10 min-w-0 w-full gap-1 px-2 text-[11px] tracking-normal md:h-9 md:w-auto md:gap-2 md:px-4 md:text-sm md:tracking-wide">
                    <Link href={`/rooms/${room.slug}`} aria-label={`View ${room.name} details`}>
                      View Details <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="gold" size="sm" className="hidden md:inline-flex">
                    <Link href={`/booking?room=${room.slug}`}>
                      <CalendarCheck className="h-4 w-4" /> Check Availability
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm" className="hidden md:inline-flex">
                    <a
                      href={contact.links.whatsappPrimary}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  </Button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* facilities recap */}
      <section className="bg-cream-alt py-6 lg:py-14">
        <div className="container">
          <Facilities />
        </div>
      </section>
    </>
  );
}
