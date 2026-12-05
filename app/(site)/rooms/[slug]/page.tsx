import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, Phone, Star } from "lucide-react";
import { siteConfig, about } from "@/lib/site-config";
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
import { Laurel } from "@/components/room/laurel";
import { summarizeReviews, formatRating } from "@/components/room/review-summary";
import { ArchFrame } from "@/components/heritage";
import {
  DistanceLadder,
  MoreRoomCard,
  RoomStory,
  SleepFrames,
  TempleWalk,
  ThingsToKnow,
  VillaFacts,
} from "@/components/room/room-story";
import { BLUR_DATA_URL } from "@/lib/utils";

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
  const title = `${room.name} in Nathdwara — ${room.priceNight}/Night`;
  const isNonAc = room.features.some((f) => /non[\s-]?ac/i.test(f));
  const facts = [isNonAc ? "Non-AC" : "AC", room.guests, room.bed, room.size].filter(Boolean).join(", ");
  const description = `${room.name} at ${siteConfig.name}, Nathdwara — ${room.blurb} ${facts}. From ${room.priceNight} per night incl. tea & coffee, an ${siteConfig.templeWalkTime} from Shrinathji Temple.`;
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
      images: [{ url: room.image, alt: room.alt }],
    },
  };
}

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "amenities", label: "Amenities" },
  { id: "bedroom", label: "Bedroom details" },
  { id: "reviews", label: "Reviews" },
  { id: "location", label: "Location" },
  { id: "about", label: "About the villa" },
  { id: "rules", label: "Cancellation & house rules" },
];

/** Facilities already covered by every room's own amenity list. */
const IN_ROOM = /\b(ac|non-ac)\b|water|bath|wi-?fi|parking|tea|coffee|mineral/i;

const SECTION = "border-t border-ui-hair py-10 lg:py-12";
const H2 = "font-serif text-[28px] font-bold leading-tight text-ui sm:text-[32px]";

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
  const bathroomPhoto = images.find((src) => /bath/i.test(src));
  const facts = [room.guests, "1 room", room.bed, "1 bathroom", room.size].filter(
    (f) => f && f.trim() !== ""
  );
  const kind = `${isNonAc ? "Non-AC" : "AC"} room in ${contact.address.city}, India`;
  const host = about.hosts[0];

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
            <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-end gap-6">
              <span aria-hidden="true" />
              <h1 className="text-center font-serif leading-[1.05]">
                <RoomName name={room.name} className="text-[3.4rem]" />
                {room.tagline ? (
                  <span className="mt-1 block text-[1.6rem] font-semibold italic text-gold-dark">{room.tagline}</span>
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
          <div className="relative z-10 -mx-5 -mt-7 rounded-t-[24px] bg-cream px-6 pt-7 text-center md:hidden">
            <h1 className="font-serif leading-[1.05]">
              <RoomName name={room.name} className="text-[2.6rem]" />
              {room.tagline ? (
                <span className="mt-1 block text-[1.3rem] font-semibold italic text-gold-dark">{room.tagline}</span>
              ) : null}
            </h1>
            <p className="mt-4 text-base">{kind}</p>
            <p className="mt-0.5 text-sm text-ui-muted">{facts.join(" · ")}</p>

            {summary.count ? (
              <a href="#reviews" className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center border-b border-ui-hair pb-6">
                <span>
                  <span className="block font-serif text-2xl font-bold leading-tight">{formatRating(summary.average)}</span>
                  <Stars className="mt-1 justify-center" />
                </span>
                <span className="flex items-center border-x border-ui-hair px-4">
                  <Laurel className="h-9 w-6 text-gold-dark" />
                  <span className="font-serif text-lg font-bold leading-[18px]">
                    {summary.guestFavourite ? (<>Guest<br />favourite</>) : (<>Guest<br />reviews</>)}
                  </span>
                  <Laurel side="right" className="h-9 w-6 text-gold-dark" />
                </span>
                <span>
                  <span className="block font-serif text-2xl font-bold leading-tight">{summary.count}</span>
                  <span className="text-xs font-semibold underline underline-offset-2">
                    Review{summary.count === 1 ? "" : "s"}
                  </span>
                </span>
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <RoomTabs tabs={TABS} />

      {/* ── Details + booking ──────────────────────────────────────── */}
      <section className="pb-12 lg:pb-16">
        <div className="container grid gap-x-[7%] lg:grid-cols-[minmax(0,1fr)_372px]">
          {/* Overview */}
          <div id="overview" className="min-w-0 pt-6 md:pt-8 lg:col-start-1 lg:row-start-1">
            <div className="hidden md:block">
              <h2 className={H2}>{kind}</h2>
              <p className="mt-1.5 text-base">{facts.join(" · ")}</p>
            </div>

            {/* Guest favourite */}
            {summary.count ? (
              <a
                href="#reviews"
                className="mt-8 hidden items-center gap-6 rounded-[16px] border border-ui-line bg-cream-light px-6 py-5 transition-shadow hover:shadow-float md:flex"
              >
                <span className="flex shrink-0 items-center">
                  <Laurel className="h-10 w-7 text-gold-dark" />
                  <span className="text-center font-serif text-[22px] font-bold leading-[22px]">
                    {summary.guestFavourite ? (<>Guest<br />favourite</>) : (<>Guest<br />reviews</>)}
                  </span>
                  <Laurel side="right" className="h-10 w-7 text-gold-dark" />
                </span>
                <span className="flex-1 text-[17px] font-semibold leading-[22px]">
                  Guests love the clean rooms, warm hosts and the short walk to Shrinathji
                </span>
                <span className="flex shrink-0 items-center gap-5">
                  <span className="text-center">
                    <span className="block font-serif text-[28px] font-bold leading-tight">{formatRating(summary.average)}</span>
                    <Stars className="mt-0.5" />
                  </span>
                  <span className="h-10 w-px bg-ui-line" aria-hidden="true" />
                  <span className="text-center">
                    <span className="block font-serif text-[28px] font-bold leading-tight">{summary.count}</span>
                    <span className="text-xs font-semibold underline underline-offset-2">
                      Review{summary.count === 1 ? "" : "s"}
                    </span>
                  </span>
                </span>
              </a>
            ) : null}

            {/* Host */}
            <div className="flex items-center gap-5 border-b border-ui-hair pb-6 md:mt-8 md:border-t md:pt-6">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-emerald ring-2 ring-gold/40">
                {brand.logo ? <Image src={brand.logo} alt="" fill sizes="40px" className="object-contain" /> : null}
              </span>
              <div>
                <p className="font-serif text-xl font-bold">Hosted by a local Nathdwara family</p>
                <p className="text-sm text-ui-muted">{host?.role ?? "Owners & Hosts"} · Guests are family</p>
              </div>
            </div>

            {/* Highlights: the walk to darshan leads, the rest sit quietly beneath it */}
            <div className="border-b border-ui-hair py-8">
              <TempleWalk walkTime={brand.templeWalkTime} checkIn={siteConfig.checkInTime} checkOut={siteConfig.checkOutTime} />
            </div>

            {/* About this room */}
            <div className="py-9">
              <RoomStory blurb={room.blurb} />
            </div>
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

            {/* Bedroom */}
            <section id="bedroom" className={SECTION}>
              <h2 className={H2}>Where you&apos;ll sleep</h2>
              <div className="mt-7">
                <SleepFrames
                  bedImage={room.image}
                  bedAlt={room.alt}
                  bed={room.bed}
                  guests={room.guests}
                  bathImage={bathroomPhoto}
                  bathAlt={`${room.name} attached bathroom`}
                />
              </div>
            </section>

            {/* Reviews */}
            <section id="reviews" className={SECTION}>
              <h2 className="sr-only">Reviews</h2>
              <ReviewsSection
                reviews={reviews}
                summary={summary}
                brandName={brand.name}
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
                      className="mt-4 inline-flex items-center gap-1 rounded-full border border-gold/60 px-4 py-2 text-[15px] font-semibold text-emerald transition hover:border-emerald hover:bg-cream-light"
                    >
                      Get directions <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
                <div className="relative rounded-[18px] p-[7px] md:self-start">
                  <div className="pointer-events-none absolute inset-0 rounded-[18px] border border-gold/50" aria-hidden="true" />
                  <div className="overflow-hidden rounded-[12px] bg-ui-soft">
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

            {/* About the villa */}
            <section id="about" className={SECTION}>
              <div className="grid gap-8 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:items-center sm:gap-10">
                <ArchFrame className="mx-auto w-full max-w-[300px] sm:max-w-none">
                  <div className="relative aspect-[4/5]">
                    <Image
                      src="/images/hero/villa-twilight.webp"
                      alt={`${brand.name} at dusk, a red Rajasthani building with lit jharokha balconies`}
                      fill
                      sizes="(max-width: 640px) 300px, 280px"
                      placeholder="blur"
                      blurDataURL={BLUR_DATA_URL}
                      className="object-cover object-[50%_35%]"
                    />
                  </div>
                </ArchFrame>
                <div>
                  <h2 className={H2}>About {brand.name}</h2>
                  <p className="mt-5 text-base leading-7">{about.intro}</p>
                  <p className="mt-4 text-base leading-7 text-ui/85">{about.story[1]}</p>
                  <div className="mt-7">
                    <VillaFacts
                      facts={[
                        { k: "Rooms", v: `${allRooms.length} rooms` },
                        { k: "Room types", v: "AC & non-AC" },
                        { k: "Shrinathji Temple", v: brand.templeWalkTime },
                        { k: "Parking", v: "Private parking" },
                      ]}
                    />
                  </div>
                  <Link
                    href="/about"
                    className="mt-6 inline-flex items-center gap-1 text-base font-semibold text-emerald underline decoration-gold/60 underline-offset-4 hover:decoration-emerald"
                  >
                    Read our story <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>

            {/* Cancellation & house rules */}
            <section id="rules" className={`${SECTION} pb-0 md:pb-0`}>
              <h2 className={H2}>Things to know</h2>
              <div className="mt-8">
                <ThingsToKnow
                  checkIn={siteConfig.checkInTime}
                  checkOut={siteConfig.checkOutTime}
                  guests={room.guests}
                  advance={siteConfig.advanceAmount}
                />
              </div>
            </section>
          </div>
        </div>
      </section>

      {/* ── More rooms ─────────────────────────────────────────────── */}
      <section className="border-t border-ui-hair bg-cream-alt py-12 lg:py-16">
        <div className="container">
          <div className="flex items-end justify-between gap-4">
            <h2 className={H2}>More rooms at {brand.shortName}</h2>
            <Link
              href="/rooms"
              className="hidden shrink-0 text-[15px] font-semibold text-emerald underline decoration-gold/60 underline-offset-4 hover:decoration-emerald sm:inline"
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
            className="mt-6 inline-block text-[15px] font-semibold text-emerald underline decoration-gold/60 underline-offset-4 sm:hidden"
          >
            Compare all {allRooms.length} rooms
          </Link>
        </div>
      </section>

      <MobileBookBar priceNight={room.priceNight} />
    </div>
  );
}

/**
 * The room's name as the page's hero: heavy serif in deep emerald with a gold
 * sheen passing over it, set on a soft gold highlighter stroke.
 */
function RoomName({ name, className }: { name: string; className?: string }) {
  return (
    <span className={`relative inline-block font-bold tracking-[-0.01em] ${className ?? ""}`}>
      <span
        className="absolute inset-x-[-0.15em] bottom-[0.08em] -z-0 h-[0.32em] -skew-x-6 rounded-full bg-[linear-gradient(90deg,rgba(224,199,126,0.75),rgba(199,162,74,0.45))]"
        aria-hidden="true"
      />
      <span className="ui-text-sheen relative text-emerald">{name}</span>
    </span>
  );
}

function Stars({ className }: { className?: string }) {
  return (
    <span className={`flex gap-[2px] ${className ?? ""}`} aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="h-3 w-3 fill-gold text-gold" />
      ))}
    </span>
  );
}
