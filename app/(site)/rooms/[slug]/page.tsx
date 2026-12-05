import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, Clock, Footprints, Phone, Star, UserRound } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import {
  absoluteUrl,
  breadcrumbSchema,
  priceNumber,
  SITE_URL,
} from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import {
  getRooms,
  getRoomBySlug,
  getBlockedRanges,
  getBrand,
  getContact,
  getTestimonials,
} from "@/lib/content-store";
import { AvailabilityCard } from "@/components/availability-card";
import { PhotoMosaic } from "@/components/room/photo-mosaic";
import { RoomTabs } from "@/components/room/room-tabs";
import { ShareSave } from "@/components/room/share-save";
import { AmenitiesSection } from "@/components/room/amenities-section";
import { ReviewsSection } from "@/components/room/reviews-section";
import { MobileBookBar } from "@/components/room/mobile-book-bar";
import { CallbackBox } from "@/components/lead-form";
import { summarizeReviews, formatRating } from "@/components/room/review-summary";
import { DistanceLadder, MoreRoomCard } from "@/components/room/room-story";

export const revalidate = 3600;

export async function generateStaticParams() {
  const rooms = await getRooms();
  return rooms.map((room) => ({ slug: room.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const room = await getRoomBySlug(params.slug);
  if (!room) return { title: "Room Not Found", robots: { index: false } };
  const title = `${room.name} Room, ${room.priceNight}/Night`;
  const isNonAc = room.features.some((f) => /non[\s-]?ac/i.test(f));
  const facts = [isNonAc ? "Non-AC" : "AC", room.guests, room.bed, room.size].filter(Boolean).join(", ");
  // Facts first so they survive Google's ~155 character cut.
  const description = `${room.name}: ${facts}. From ${room.priceNight} a night with tea & coffee, an ${siteConfig.templeWalkTime} from Shrinathji Temple, Nathdwara.`;
  return {
    title,
    description,
    keywords: [
      `${room.name} Nathdwara`,
      "rooms near Shrinathji Temple",
      isNonAc ? "budget room Nathdwara" : "AC room Nathdwara booking",
      `${room.guests} room Nathdwara`,
    ],
    alternates: { canonical: `/rooms/${room.slug}/` },
    openGraph: {
      type: "website",
      title,
      description,
      url: absoluteUrl(`/rooms/${room.slug}`),
      images: [{ url: room.image, alt: room.alt }, { url: "/images/villa-exterior-og.jpg", width: 1200, height: 630, alt: siteConfig.name }],
    },
  };
}

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "amenities", label: "Amenities" },
  { id: "reviews", label: "Reviews" },
  { id: "location", label: "Location" },
  { id: "rules", label: "Rules" },
];

/** Facilities already covered by every room's own amenity list. */
const IN_ROOM = /\b(ac|non-ac)\b|water|bath|wi-?fi|parking|tea|coffee|mineral/i;

const SECTION = "border-t border-ui-hair py-7 sm:py-10 lg:py-12";
const H2 = "font-serif text-[1.5rem] font-semibold leading-tight text-ink sm:text-[2rem]";

export default async function RoomDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const [allRooms, blockedRanges, brand, contact, reviews] = await Promise.all([
    getRooms(),
    getBlockedRanges(),
    getBrand(),
    getContact(),
    getTestimonials(),
  ]);
  const room = allRooms.find((r) => r.slug === params.slug);
  if (!room) notFound();

  const others = allRooms.filter((r) => r.slug !== room.slug);
  const images = Array.from(new Set([room.image, ...room.gallery]));
  const isNonAc = room.features.some((f) => /non[\s-]?ac/i.test(f));
  const summary = summarizeReviews(reviews);
  const propertyAmenities = siteConfig.facilities.map((f) => f.label).filter((l) => !IN_ROOM.test(l));
  const facts = [room.guests, "1 room", room.bed, "1 bathroom", room.size].filter(
    (f) => f && f.trim() !== ""
  );
  const kind = `${isNonAc ? "Non-AC" : "AC"} room in ${contact.address.city}, India`;

  // HotelRoom + Offer makes the nightly rate eligible for rich results, and
  // ties this page back to the site-wide Hotel entity in the root layout.
  const roomSchema = {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: `${room.name} — ${brand.name}, Nathdwara`,
    description: room.blurb,
    url: absoluteUrl(`/rooms/${room.slug}`),
    image: images.map((src) => (src.startsWith("http") ? src : `${SITE_URL}${src}`)),
    ...(room.bed ? { bed: { "@type": "BedDetails", typeOfBed: room.bed } } : {}),
    occupancy: { "@type": "QuantitativeValue", name: room.guests },
    ...(room.size ? { floorSize: { "@type": "QuantitativeValue", name: room.size } } : {}),
    amenityFeature: room.amenities.map((a) => ({
      "@type": "LocationFeatureSpecification",
      name: a,
      value: true,
    })),
    containedInPlace: { "@id": `${SITE_URL}/#lodging` },
    offers: {
      "@type": "Offer",
      price: priceNumber(room.priceNight),
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: absoluteUrl("/booking"),
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: priceNumber(room.priceNight),
        priceCurrency: "INR",
        unitCode: "DAY",
        unitText: "per night",
      },
    },
  };

  return (
    <div className="bg-cream text-ui">
      <Schema data={roomSchema} />
      <Schema
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Rooms", path: "/rooms" },
          { name: room.name, path: `/rooms/${room.slug}` },
        ])}
      />

      {/* ── Title + photos ─────────────────────────────────────────── */}
      <section className="md:pb-8 md:pt-6">
        <div className="container">
          {/* Tablets and up: breadcrumb, title, share/save */}
          <div className="hidden md:block">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-ui-muted">
              <Link href="/" className="hover:text-ui hover:underline">Home</Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <Link href="/rooms" className="hover:text-ui hover:underline">Rooms</Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-ui">{room.name}</span>
            </nav>
            {/* Title centred; share and save keep to the right. */}
            <div className="mt-3 flex items-end justify-between gap-6">
              <h1 className="font-serif text-[2.8rem] font-semibold leading-[1.05] text-ink">
                {room.name}
                {room.tagline ? (
                  <span className="mt-1.5 block font-sans text-lg font-normal text-ink/70">{room.tagline}</span>
                ) : null}
              </h1>
              <div className="justify-self-end">
                <ShareSave slug={room.slug} title={`${room.name} — ${brand.name}`} />
              </div>
            </div>
          </div>

          {/* Phones: back, share, save above a full-width photo */}
          <div className="-mx-2 flex items-center justify-between py-1.5 md:hidden">
            <Link
              href="/rooms"
              aria-label="Back to all rooms"
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-ui-soft"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <ShareSave slug={room.slug} title={`${room.name} — ${brand.name}`} iconOnly />
          </div>

          <div className="md:mt-6">
            <PhotoMosaic images={images} name={room.name} />
          </div>

          {/* Phones: details sheet that overlaps the bottom of the photo */}
          <div className="relative z-10 -mx-5 -mt-6 rounded-t-[22px] bg-cream px-5 pb-1 pt-5 text-center md:hidden">
            <h1 className="font-serif text-[1.9rem] font-semibold leading-[1.05] text-ink">
              {room.name}
              {room.tagline ? (
                <span className="mt-1 block font-sans text-sm font-normal text-ink/70">{room.tagline}</span>
              ) : null}
            </h1>
            <p className="mt-2 text-[13px] text-ui-muted">{facts.join(", ")}</p>
          </div>
        </div>
      </section>

      <RoomTabs tabs={TABS} />

      {/* ── Details + booking ──────────────────────────────────────── */}
      <section className="pb-12 lg:pb-16">
        <div className="container grid gap-x-[7%] lg:grid-cols-[minmax(0,1fr)_372px]">
          {/* Overview */}
          <div id="overview" className="min-w-0 pt-4 md:pt-8 lg:col-start-1 lg:row-start-1">
            <div className="hidden md:block">
              <h2 className={H2}>{kind}</h2>
              <p className="mt-1.5 text-base text-ink/75">{facts.join(", ")}</p>
            </div>
            {summary.count ? (
              <a href="#reviews" className="inline-flex items-center gap-1.5 text-[15px] text-ink hover:underline md:mt-3 md:text-base">
                <Star className="h-4 w-4 fill-gold text-gold" aria-hidden="true" />
                <span className="font-semibold">{formatRating(summary.average)}</span>
                <span className="text-ink/60">
                  from {summary.count} review{summary.count === 1 ? "" : "s"}
                </span>
              </a>
            ) : null}

            {/* The three things guests ask first. */}
            <ul className="mt-4 divide-y divide-ui-hair border-y border-ui-hair md:mt-7">
              {[
                { icon: Footprints, title: `${brand.templeWalkTime.replace(/^./, (c) => c.toUpperCase())} to Shrinathji Temple`, sub: "1.2 km through the old town, easy for Mangla darshan" },
                { icon: Clock, title: `Check-in from ${siteConfig.checkInTime}`, sub: `Check-out by ${siteConfig.checkOutTime}` },
                { icon: UserRound, title: "Hosted by a local Nathdwara family", sub: "We live here and look after every guest ourselves" },
              ].map((h) => (
                <li key={h.title} className="flex items-start gap-3.5 py-3 md:gap-4 md:py-4">
                  <h.icon className="mt-0.5 h-5 w-5 shrink-0 text-ink/70 md:h-6 md:w-6" aria-hidden="true" />
                  <div>
                    <p className="text-[15px] font-semibold text-ink md:text-base">{h.title}</p>
                    <p className="text-sm text-ink/65">{h.sub}</p>
                  </div>
                </li>
              ))}
            </ul>

            <p className="py-5 text-[15px] leading-7 text-ink/85 md:py-7 md:text-[1.05rem] md:leading-8">{room.blurb}</p>
          </div>

          {/* Booking card: beside everything on desktop, after the overview on phones. */}
          <aside
            id="room-booking"
            className="min-w-0 pb-4 lg:sticky lg:top-[160px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:pt-8"
          >
            <AvailabilityCard
              room={room}
              blockedRanges={blockedRanges}
              brandName={brand.name}
              whatsappNumber={contact.phones.e164Primary.replace("+", "")}
            />
            <CallbackBox roomSlug={room.slug} />
            <a
              href={contact.phones.telPrimary}
              className="mt-6 flex items-center justify-center gap-2 text-sm text-ui-muted hover:text-ui"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Need help? Call <span className="font-semibold text-ui underline underline-offset-2">{contact.phones.primary}</span>
            </a>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            {/* Amenities */}
            <section id="amenities" className={SECTION}>
              <h2 className={H2}>What this room offers</h2>
              <div className="mt-6">
                <AmenitiesSection room={room.amenities} property={propertyAmenities} />
              </div>
            </section>

            {/* Reviews */}
            <section id="reviews" className={SECTION}>
              <h2 className="sr-only">Reviews</h2>
              <ReviewsSection
                reviews={reviews}
                summary={summary}
                room={{ slug: room.slug, name: room.name }}
                whatsappNumber={contact.phones.e164Primary.replace("+", "")}
              />
            </section>

            {/* Location */}
            <section id="location" className={SECTION}>
              <h2 className={H2}>Where you&apos;ll be</h2>
              <div className="mt-7 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-10 lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                <div>
                  <DistanceLadder villaName={brand.name} walkTime={brand.templeWalkTime} />
                  <div className="mt-7 border-t border-ui-hair pt-5">
                    <p className="text-base font-semibold">
                      {contact.address.city}, {contact.address.state}, India
                    </p>
                    <p className="mt-1 text-[15px] leading-6 text-ui-muted">
                      {contact.address.full}. A {brand.templeWalkTime} to Shrinathji Temple.
                    </p>
                    <a
                      href={contact.links.mapsDirections}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1 rounded-full border border-emerald/70 px-4 py-2 text-[15px] font-semibold text-ink transition-colors hover:bg-[#F6E4E1]"
                    >
                      Get directions <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
                <div className="md:self-start">
                  <div className="overflow-hidden rounded-[1.25rem] border border-ink/[0.08] bg-ui-soft">
                    <iframe
                      src={contact.links.mapsEmbed}
                      title={`Map showing ${brand.name}`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="block h-[300px] w-full md:h-[440px]"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Cancellation & house rules */}
            <section id="rules" className={`${SECTION} pb-0 md:pb-0`}>
              <h2 className={H2}>House rules</h2>
              <dl className="mt-6 grid gap-6 sm:grid-cols-3">
                {[
                  { k: "Check-in and check-out", v: [`Check-in from ${siteConfig.checkInTime}`, `Check-out by ${siteConfig.checkOutTime}`, `${room.guests} at most`] },
                  { k: "Cancellation", v: ["Free cancellation up to 24 hours before check-in", "No refund after that"] },
                  { k: "Payment", v: [`₹${siteConfig.advanceAmount} online to confirm`, "The rest at check-in"] },
                ].map((r) => (
                  <div key={r.k}>
                    <dt className="text-base font-semibold text-ink">{r.k}</dt>
                    {r.v.map((line) => (
                      <dd key={line} className="mt-1 text-[0.95rem] text-ink/75">
                        {line}
                      </dd>
                    ))}
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </section>

      {/* ── More rooms ─────────────────────────────────────────────── */}
      <section className="border-t border-ui-hair bg-cream-alt py-9 sm:py-12 lg:py-16">
        <div className="container">
          <div className="flex items-end justify-between gap-4">
            <h2 className={H2}>More rooms at {brand.shortName}</h2>
            <Link
              href="/rooms"
              className="hidden shrink-0 text-[15px] font-semibold text-ink underline decoration-gold/60 underline-offset-4 hover:decoration-emerald sm:inline"
            >
              Compare all {allRooms.length} rooms
            </Link>
          </div>
          <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-8 lg:gap-y-12 sm:overflow-visible sm:px-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
            {others.map((r) => (
              <li key={r.slug} className="w-[78%] shrink-0 snap-start sm:w-auto">
                <MoreRoomCard room={r} rating={summary.count ? formatRating(summary.average) : null} />
              </li>
            ))}
          </ul>
          <Link
            href="/rooms"
            className="mt-6 inline-block text-[15px] font-semibold text-ink underline decoration-gold/60 underline-offset-4 sm:hidden"
          >
            Compare all {allRooms.length} rooms
          </Link>
        </div>
      </section>

      <MobileBookBar priceNight={room.priceNight} />
    </div>
  );
}
