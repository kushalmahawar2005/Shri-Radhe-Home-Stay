import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  Coffee,
  DoorOpen,
  Droplets,
  Moon,
  Flame,
  Sparkles,
  Star,
  Sun,
  Users,
  type LucideIcon,
} from "lucide-react";
import { attractions, type Room } from "@/lib/site-config";
import { AmenityIcon } from "@/components/amenity-icon";
import { ArchFrame, TempleGlyph, VillaGlyph } from "@/components/heritage";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

/**
 * The room page's story sections, drawn in the villa's own vocabulary: Mewar
 * arch frames with a gold hairline, the jaali wash, emerald bands and small
 * line drawings of the villa and the temple. Every diagram here carries a
 * real fact (a walk, a stay, a deadline, a payment) rather than decoration.
 */

const isNonAcRoom = (r: Pick<Room, "features">) => r.features.some((f) => /non[\s-]?ac/i.test(f));

/* ────────────────────────────────────────────────────────────────────────
 *  Overview: the walk to darshan, then the three things every guest asks
 * ──────────────────────────────────────────────────────────────────────── */

/**
 * The walk to darshan, painted: the villa on the left, Shrinathji's gateway on
 * the right and the night lane between them, with the three things every guest
 * asks set along the foot of the same card.
 */
export function TempleWalk({ walkTime, checkIn, checkOut }: { walkTime: string; checkIn: string; checkOut: string }) {
  const temple = attractions.find((a) => /shrinathji/i.test(a.name));
  const items: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: DoorOpen, title: `Check-in from ${checkIn}`, text: `Checkout by ${checkOut}.` },
    { icon: Coffee, title: "Tea, coffee & milk on us", text: "Free, plus mineral water and WiFi." },
    { icon: Sparkles, title: "Clean, peaceful stay", text: "Spotless rooms, calm atmosphere." },
  ];
  return (
    <div className="relative overflow-hidden rounded-[20px] bg-emerald-dark text-cream-light shadow-card">
      <div className="pointer-events-none absolute inset-[7px] z-10 rounded-[14px] border border-gold-light/30" aria-hidden="true" />

      {/* The painting, with the walk written in the dark sky between the two buildings
          (under the painting on phones, where the sky is too narrow for it). */}
      <div className="relative">
      <div className="relative aspect-[3/1]">
        <Image
          src="/images/night-lane-to-temple.webp"
          alt="A night lane in Nathdwara, from the lit villa on the left to the glowing gateway of Shrinathji Temple on the right"
          fill
          sizes="(max-width: 1024px) 100vw, 760px"
          className="object-cover"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-emerald-dark to-transparent" aria-hidden="true" />

        <span className="absolute bottom-2 left-4 text-[10.5px] font-bold uppercase tracking-[0.12em] text-gold-light [text-shadow:0_1px_6px_rgba(0,0,0,0.9)] sm:bottom-4 sm:left-7 sm:text-[13px] sm:tracking-[0.14em]">
          Shri Radha Villa Stay
        </span>
        <span className="absolute bottom-2 right-4 text-right text-[10.5px] font-bold uppercase tracking-[0.12em] text-gold-light [text-shadow:0_1px_6px_rgba(0,0,0,0.9)] sm:bottom-4 sm:right-7 sm:text-[13px] sm:tracking-[0.14em]">
          Shrinathji Temple
        </span>
      </div>

        <p className="px-6 pt-5 text-center sm:absolute sm:inset-x-0 sm:top-[20%] sm:pt-0">
          <span className="block font-serif text-[2.2rem] font-bold leading-none tracking-[-0.01em] text-gold-light [text-shadow:0_2px_16px_rgba(8,20,15,0.8)] first-letter:uppercase sm:text-[2.8rem]">
            {walkTime}
          </span>
          {temple ? (
            <span className="mt-2 block text-[14px] font-semibold text-cream/90 [text-shadow:0_1px_8px_rgba(8,20,15,0.9)] sm:text-[15px]">
              {temple.byCar} through the old town lanes, easy for Mangla darshan
            </span>
          ) : null}
        </p>
      </div>

      {/* The three things every guest asks, on the same night ground. */}
      <ul className="relative mt-4 grid grid-cols-3 divide-x divide-gold-light/15 border-t border-gold-light/20 px-4 pb-5 pt-4 sm:mt-0 sm:px-7 sm:pb-6 sm:pt-5">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="min-w-0 px-2 first:pl-0 last:pr-0 sm:px-5">
            <Icon className="h-5 w-5 shrink-0 text-gold-light sm:h-7 sm:w-7" strokeWidth={1.7} aria-hidden="true" />
            <div>
              <p className="mt-1.5 text-[12.5px] font-bold leading-[1.25] text-cream-light sm:mt-3 sm:text-[1.02rem] sm:leading-tight">{title}</p>
              <p className="mt-1 text-[11.5px] font-medium leading-[1.4] text-cream/80 sm:text-[14px] sm:leading-[1.45]">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The room's own description, set as a lead paragraph with a gold initial. */
export function RoomStory({ blurb }: { blurb: string }) {
  return (
    <div className="max-w-[62ch]">
      <p className="font-serif text-[1.4rem] font-semibold leading-[1.45] text-ui first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-serif first-letter:text-[3.6rem] first-letter:font-bold first-letter:leading-[0.8] first-letter:text-gold-dark sm:text-[1.5rem]">
        {blurb}
      </p>
      <p className="mt-4 text-base font-semibold leading-7 text-ui">
        Free tea, coffee, milk, WiFi and 24x7 hot water.
      </p>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
 *  Where you'll sleep: photographs hung in arch frames
 * ──────────────────────────────────────────────────────────────────────── */

export function SleepFrames({
  bedImage,
  bedAlt,
  bed,
  guests,
  bathImage,
  bathAlt,
}: {
  bedImage: string;
  bedAlt: string;
  bed: string;
  guests: string;
  bathImage?: string;
  bathAlt: string;
}) {
  const frames = [
    {
      title: "Bedroom",
      image: bedImage,
      alt: bedAlt,
      kind: "bed",
      lines: [
        { icon: BedDouble, text: bed },
        { icon: Users, text: `Sleeps ${guests}` },
      ],
    },
    {
      title: "Attached bathroom",
      image: bathImage,
      alt: bathAlt,
      kind: "bath",
      lines: [
        { icon: Flame, text: "Geyser" },
        { icon: Droplets, text: "24-hour hot & cold water" },
      ],
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-8">
      {frames.map((f) => (
        <figure key={f.title}>
          <ArchFrame>
            <div className="relative aspect-[4/5]">
              {f.image ? (
                <Image
                  src={f.image}
                  alt={f.alt}
                  fill
                  sizes="(max-width: 640px) 46vw, 330px"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="object-cover"
                />
              ) : (
                // No photo yet: an emerald jaali panel with the line icon, never an empty box.
                <div className="absolute inset-0 isolate grid place-items-center bg-emerald">
                  <div className="pointer-events-none absolute inset-0 -z-10 bg-[url('/images/heritage-jaali.svg')] bg-[length:160px_160px] opacity-90" aria-hidden="true" />
                  <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_40%,rgba(224,199,126,0.2),transparent_65%)]" aria-hidden="true" />
                  <AmenityIcon label={f.kind === "bath" ? "Attached bath with geyser" : "Bed"} size="lg" tone="dark" className="h-16 w-16 sm:h-20 sm:w-20 [&>svg]:h-7 [&>svg]:w-7 sm:[&>svg]:h-9 sm:[&>svg]:w-9" />
                </div>
              )}
            </div>
          </ArchFrame>
          <figcaption className="mt-4 px-1">
            <p className="font-serif text-[1.3rem] font-bold leading-tight">{f.title}</p>
            <ul className="mt-2 space-y-1.5">
              {f.lines.filter((l) => l.text).map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2 text-sm leading-5 text-ui-muted">
                  <Icon className="mt-[1px] h-4 w-4 shrink-0 text-gold-dark" strokeWidth={1.6} aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
 *  Location: how far everything is, nearest first
 * ──────────────────────────────────────────────────────────────────────── */

export function DistanceLadder({ villaName, walkTime }: { villaName: string; walkTime: string }) {
  const km = (s: string) => parseFloat(s) || Infinity;
  const mins = (s: string) => parseFloat(s) || Infinity;
  const stops = [...attractions]
    .sort((a, b) => km(a.byCar) - km(b.byCar) || mins(a.byBike) - mins(b.byBike))
    .slice(0, 5);

  return (
    <ol className="relative">
      {/* the road */}
      <span className="absolute bottom-3 left-[15px] top-3 w-0 border-l-2 border-dotted border-gold/60" aria-hidden="true" />

      <li className="relative flex items-center gap-4 pb-6">
        <span className="relative grid h-8 w-8 shrink-0 place-items-center bg-cream text-emerald">
          <VillaGlyph className="h-7 w-7" />
        </span>
        <span>
          <span className="block font-serif text-lg font-bold leading-tight">{villaName}</span>
          <span className="text-sm text-ui-muted">You stay here</span>
        </span>
      </li>

      {stops.map((a, i) => {
        const temple = /shrinathji/i.test(a.name);
        return (
          <li key={a.name} className={cn("relative flex items-center gap-4", i < stops.length - 1 && "pb-5")}>
            <span className="grid w-8 shrink-0 place-items-center">
              {temple ? (
                <span className="grid h-8 w-8 place-items-center bg-cream text-emerald">
                  <TempleGlyph className="h-7 w-7" />
                </span>
              ) : (
                <span className="h-3 w-3 rounded-full border-2 border-gold bg-cream ring-4 ring-cream" />
              )}
            </span>
            <span className="flex min-w-0 flex-1 items-baseline justify-between gap-3 border-b border-ui-hair pb-3">
              <span className={cn("leading-tight", temple ? "font-serif text-lg font-bold" : "text-[15px]")}>{a.name}</span>
              <span className="shrink-0 text-right text-sm tabular-nums text-ui-muted">
                {temple ? (
                  <span className="font-semibold text-emerald first-letter:uppercase">{walkTime}</span>
                ) : (
                  <>
                    {a.byCar}
                    <span className="mx-1.5 text-gold" aria-hidden="true">/</span>
                    {a.byBike.toLowerCase()} by road
                  </>
                )}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ────────────────────────────────────────────────────────────────────────
 *  About the villa
 * ──────────────────────────────────────────────────────────────────────── */

export function VillaFacts({ facts }: { facts: { k: string; v: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
      {facts.map((f) => (
        <div key={f.k} className="border-t border-gold/40 pt-2.5">
          <dt className="text-[13px] text-ui-muted">{f.k}</dt>
          <dd className="font-serif text-[1.3rem] font-bold leading-tight first-letter:uppercase">{f.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ────────────────────────────────────────────────────────────────────────
 *  Things to know: the stay, the cancellation window and the payment, drawn
 * ──────────────────────────────────────────────────────────────────────── */

function KnowRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-4 border-t border-ui-hair py-7 first:border-t-0 first:pt-0 sm:grid-cols-[11rem_1fr] sm:gap-8 lg:grid-cols-1 lg:gap-4 xl:grid-cols-[11rem_1fr] xl:gap-8">
      <h3 className="font-serif text-xl font-bold leading-tight">{title}</h3>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function ThingsToKnow({
  checkIn,
  checkOut,
  guests,
  advance,
}: {
  checkIn: string;
  checkOut: string;
  guests: string;
  advance: number;
}) {
  return (
    <div>
      <KnowRow title="House rules">
        {/* Your stay, from the afternoon you arrive to the morning you leave. */}
        <div className="relative px-2 pt-1">
          <div className="-mx-2 flex items-center justify-between text-gold-dark">
            <Sun className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            <Moon className="h-4 w-4 text-emerald" strokeWidth={1.6} aria-hidden="true" />
            <Sun className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </div>
          <div className="relative mt-2 h-2.5 rounded-full bg-gradient-to-r from-gold-light via-emerald to-gold-light">
            <span className="absolute -top-1 left-0 h-[18px] w-[18px] -translate-x-1/2 rounded-full border-2 border-emerald bg-cream" aria-hidden="true" />
            <span className="absolute -top-1 right-0 h-[18px] w-[18px] translate-x-1/2 rounded-full border-2 border-emerald bg-cream" aria-hidden="true" />
          </div>
          <div className="-mx-2 mt-3 flex justify-between gap-4 text-sm">
            <p>
              <span className="block font-semibold text-ui">Check-in after {checkIn}</span>
              <span className="text-ui-muted">Arrival day</span>
            </p>
            <p className="text-right">
              <span className="block font-semibold text-ui">Checkout before {checkOut}</span>
              <span className="text-ui-muted">Departure day</span>
            </p>
          </div>
        </div>
        <ul className="mt-5 flex flex-wrap gap-2 text-sm">
          <li className="inline-flex items-center gap-2 rounded-full border border-ui-line bg-cream-light px-3.5 py-1.5">
            <Users className="h-4 w-4 text-gold-dark" strokeWidth={1.6} aria-hidden="true" />
            {guests} maximum
          </li>
          <li className="inline-flex items-center gap-2 rounded-full border border-ui-line bg-cream-light px-3.5 py-1.5">
            <DoorOpen className="h-4 w-4 text-gold-dark" strokeWidth={1.6} aria-hidden="true" />
            Early check-in or late checkout subject to availability
          </li>
        </ul>
      </KnowRow>

      <KnowRow title="Cancellation policy">
        {/* Two windows on one line: free until a day before, no refund after. */}
        <div className="relative">
          <div className="flex h-11 overflow-hidden rounded-[10px] border border-ui-line text-[13px] font-semibold sm:text-sm">
            <span className="flex w-[68%] items-center bg-emerald px-3.5 text-cream-light">Free cancellation</span>
            <span className="flex flex-1 items-center justify-center bg-[repeating-linear-gradient(135deg,#EFE6D0_0_6px,#E2D5B5_6px_8px)] px-2 text-center text-ui-muted">
              No refund
            </span>
          </div>
          {/* the deadline, pinned where the two windows meet */}
          <span className="absolute -bottom-2 -top-2 left-[68%] w-0 border-l-2 border-gold-dark" aria-hidden="true" />
        </div>
        <div className="mt-3 flex text-[13px] text-ui-muted">
          <span className="w-[68%] pr-2">From booking</span>
          <span className="flex-1 border-l-2 border-transparent pl-2 font-semibold leading-tight text-ui">24 hours before check-in</span>
        </div>
        <p className="mt-3 text-sm font-medium leading-6 text-ui-muted">
          <strong className="font-bold text-ui">Free cancellation</strong> until 24 hours before check-in.
        </p>
      </KnowRow>

      <KnowRow title="Payment">
        <ol className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
          <li className="rounded-[14px] border border-gold/45 bg-cream-light p-4">
            <span className="text-[1.6rem] font-bold leading-none text-emerald">₹{advance}</span>
            <p className="mt-1.5 text-sm leading-5">Pay online to confirm instantly</p>
          </li>
          <li className="hidden items-center text-gold sm:flex" aria-hidden="true">
            <svg viewBox="0 0 40 12" className="h-3 w-10" focusable="false">
              <path d="M1 6h34M30 1.5 35.5 6 30 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </li>
          <li className="rounded-[14px] border border-ui-line p-4">
            <span className="text-[1.15rem] font-bold leading-tight">Remaining amount</span>
            <p className="mt-1.5 text-sm leading-5 text-ui-muted">At check-in, at the villa</p>
          </li>
        </ol>
        <p className="mt-3 text-sm leading-6 text-ui-muted">Or request a booking and pay at the villa.</p>
      </KnowRow>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
 *  More rooms: each room hung in its own arch, like a row of jharokhas
 * ──────────────────────────────────────────────────────────────────────── */

export function MoreRoomCard({ room, rating }: { room: Room; rating: string | null }) {
  const nonAc = isNonAcRoom(room);
  return (
    <Link href={`/rooms/${room.slug}`} className="group block rounded-[21px] focus-visible:ring-offset-cream-alt">
      <ArchFrame ringClassName="group-hover:inset-[3px] group-hover:border-gold">
        <div className="relative aspect-[4/4.6]">
          <Image
            src={room.image}
            alt={room.alt}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 33vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover transition-transform duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0f2219]/70 to-transparent" aria-hidden="true" />
          <div className="absolute inset-x-3 bottom-3 flex flex-wrap gap-1.5 text-[12.5px] font-semibold">
            <span className="rounded-full bg-cream-light/95 px-2.5 py-1 text-emerald">{nonAc ? "Non-AC" : "AC"}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-cream-light/95 px-2.5 py-1 text-ui">
              <Users className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.8} aria-hidden="true" />
              {room.guests}
            </span>
          </div>
        </div>
      </ArchFrame>
      <div className="mt-4 px-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-[1.55rem] font-bold leading-tight text-emerald">{room.name}</h3>
          {rating ? (
            <span className="flex shrink-0 items-center gap-1 text-sm">
              <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden="true" />
              {rating}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-[15px] text-ui-muted">{room.tagline}</p>
        <div className="mt-3 flex items-center gap-3 border-t border-gold/30 pt-3">
          <p className="text-[15px]">
            <span className="font-serif text-[1.35rem] font-bold text-ui">{room.priceNight}</span>
            <span className="text-ui-muted"> / night</span>
          </p>
          <span className="ml-auto text-sm font-semibold text-emerald underline decoration-gold/60 decoration-1 underline-offset-4 transition-colors group-hover:decoration-emerald">
            View room
          </span>
        </div>
      </div>
    </Link>
  );
}
