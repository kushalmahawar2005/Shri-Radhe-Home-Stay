"use client";

import { OtaCompare } from "@/components/ota-compare";
import { useState, useTransition, type PointerEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeIndianRupee,
  CheckCircle2,
  Coffee,
  Loader2,
  MessageCircle,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { siteConfig, guestOptions } from "@/lib/site-config";
import {
  DateRangePicker,
  type BlockedRange,
} from "@/components/ui/date-range-picker";
import { GuestSelect } from "@/components/ui/guest-select";
import { checkRoomAvailability, type AvailabilityResult } from "@/app/(site)/booking/actions";

type CardRoom = { slug: string; name: string; priceNight: string; guests: string };

function overlaps(from: string, to: string, blocked: BlockedRange[]) {
  return Boolean(from && to) && blocked.some((b) => b.from < to && b.to > from);
}

function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0;
  const ms = new Date(`${checkOut}T00:00:00`).getTime() - new Date(`${checkIn}T00:00:00`).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

function fmt(d: string) {
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** "3 Adults + 1 Child" → { adults: 3, children: 1 } */
function party(label: string) {
  const adults = Number(/(\d+)\s*adult/i.exec(label)?.[1] ?? 0);
  const children = Number(/(\d+)\s*child/i.exec(label)?.[1] ?? 0);
  return { adults, children };
}

/** Guest choices that fit the room: no more adults, and no more people, than it sleeps. */
function optionsFor(capacity: string) {
  const cap = party(capacity);
  if (!cap.adults) return [...guestOptions];
  return guestOptions.filter((o) => {
    const p = party(o);
    return p.adults <= cap.adults && p.adults + p.children <= cap.adults + cap.children;
  });
}

/** The brand button: a soft highlight follows the pointer across it. */
function glow(e: PointerEvent<HTMLButtonElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}

/**
 * Booking card for the room page: nightly rate (or the total once dates are
 * picked), dates, guests, then a live availability check. Only when the room
 * is free does it offer to continue to /booking, landing the guest directly
 * on the details form.
 */
export function AvailabilityCard({
  room,
  blockedRanges = {},
  brandName = siteConfig.name,
  whatsappNumber = siteConfig.phones.e164Primary.replace("+", ""),
}: {
  room: CardRoom;
  blockedRanges?: Record<string, BlockedRange[]>;
  brandName?: string;
  /** Bare e164 digits (no +) for the WhatsApp deep link. */
  whatsappNumber?: string;
}) {
  const router = useRouter();
  const options = optionsFor(room.guests);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState<string>(
    options.includes("2 Adults" as (typeof options)[number]) ? "2 Adults" : options[0] ?? "2 Adults"
  );
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [error, setError] = useState("");
  const [checking, startCheck] = useTransition();

  const blockedForRoom = blockedRanges[room.slug] ?? [];
  const nights = nightsBetween(checkIn, checkOut);
  const rate = Number(room.priceNight.replace(/[^0-9]/g, "")) || 0;
  const total = nights * rate;

  function reset() {
    setResult(null);
    setError("");
  }

  function check() {
    if (!checkIn || !checkOut) {
      setError("Choose your check-in and checkout dates first.");
      return;
    }
    setError("");
    // The calendar already knows some booked dates — answer instantly for those.
    if (overlaps(checkIn, checkOut, blockedForRoom)) {
      setResult({ status: "booked", alternatives: [] });
    }
    startCheck(async () => {
      setResult(await checkRoomAvailability({ roomSlug: room.slug, checkIn, checkOut }));
    });
  }

  function continueBooking(slug = room.slug) {
    const params = new URLSearchParams({ room: slug, checkin: checkIn, checkout: checkOut, guests });
    router.push(`/booking?${params.toString()}#your-details`);
  }

  const waMessage = `Jai Shri Krishna! I'd like to check availability for the ${room.name} at ${brandName}.${
    checkIn ? `\nCheck-in: ${checkIn}` : ""
  }${checkOut ? `\nCheck-out: ${checkOut}` : ""}\nGuests: ${guests}`;

  const ready = result?.status === "available" || result?.status === "unknown";

  return (
    <div className="flex flex-col gap-6 text-ui">
      {/* Perks */}
      {/* Phones and tablets: the perks side by side in a row that swipes, like an app's offer cards.
          Desktop sidebar: one card with the perks listed. */}
      <div className="lg:rounded-[16px] lg:border lg:border-ui-line lg:bg-cream-light lg:px-5 lg:pb-1 lg:pt-4 lg:shadow-float">
        <p className="font-serif text-[22px] font-bold leading-none">
          Offers <em className="ui-text-sheen font-semibold text-gold-dark">for you</em>
        </p>
        <div className="-mx-5 mt-3 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:mt-0 lg:block lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {PERKS.map((p, i) => (
            <div
              key={p.title}
              className={`flex w-[68%] shrink-0 snap-start flex-col gap-2 rounded-[14px] border border-ui-line bg-cream-light p-3.5 shadow-soft sm:w-[42%] lg:w-auto lg:flex-row lg:items-center lg:gap-4 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-4 lg:shadow-none ${i ? "lg:border-t lg:border-ui-hair" : ""}`}
            >
              <p.icon className="h-7 w-7 shrink-0 text-emerald" strokeWidth={1.5} aria-hidden="true" />
              <p className="text-[15px] leading-snug">
                <span className="font-serif text-lg font-bold leading-tight">{p.title}</span>
                <span className="block text-[13px] text-ui-muted">{p.body}</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[16px] border border-ui-line bg-cream-light p-6 shadow-float">
        {/* Price */}
        <OtaCompare slug={room.slug} priceNight={room.priceNight} className="mb-2" />
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          {nights ? (
            <>
              <span className="font-serif text-[30px] font-bold leading-none text-emerald underline decoration-gold/60 underline-offset-4">{rupees(total)}</span>
              <span className="text-base">for {nights} night{nights === 1 ? "" : "s"}</span>
            </>
          ) : (
            <>
              <span className="ui-text-sheen font-serif text-[30px] font-bold leading-none text-emerald">{room.priceNight}</span>
              <span className="text-base">night</span>
            </>
          )}
        </p>

        {/* Dates + guests, one bordered block */}
        <div className="mt-6">
          <DateRangePicker
            appearance="clean"
            checkIn={checkIn}
            checkOut={checkOut}
            blocked={blockedForRoom}
            onChange={(ci, co) => {
              setCheckIn(ci);
              setCheckOut(co);
              reset();
            }}
          />
          <GuestSelect value={guests} options={options} onChange={setGuests} />
        </div>

        <p className="mt-4 rounded-[8px] bg-ui-soft px-3 py-2 text-center text-[13px]">
          Free cancellation up to <span className="font-semibold">24 hours</span> before check-in
        </p>

        {error ? (
          <p role="alert" className="mt-4 text-sm font-medium text-[#C13515]">{error}</p>
        ) : null}

        {/* Result */}
        <div aria-live="polite">
          {checking && !result ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-ui-muted"><Loader2 className="h-4 w-4 animate-spin" /> Checking live availability…</p>
          ) : null}

          {result?.status === "available" ? (
            <p className="mt-4 flex items-start gap-2 text-sm">
              <CheckCircle2 className="mt-px h-5 w-5 shrink-0 text-[#008A05]" aria-hidden="true" />
              <span><span className="font-semibold text-[#008A05]">Available.</span> {room.name} is free {fmt(checkIn)} – {fmt(checkOut)}.</span>
            </p>
          ) : null}

          {result?.status === "booked" ? (
            <div className="mt-4">
              <p className="flex items-start gap-2 text-sm">
                <XCircle className="mt-px h-5 w-5 shrink-0 text-[#C13515]" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-[#C13515]">Not available.</span> {room.name} is booked on some of these
                  dates. Try other dates{result.alternatives.length ? " or one of these rooms" : ""}.
                </span>
              </p>
              {checking ? (
                <p className="mt-2 flex items-center gap-2 text-xs text-ui-muted"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Looking for other free rooms…</p>
              ) : null}
              {result.alternatives.length ? (
                <ul className="mt-3 divide-y divide-ui-hair rounded-[10px] border border-ui-line">
                  {result.alternatives.map((alt) => (
                    <li key={alt.slug}>
                      <button
                        type="button"
                        onClick={() => continueBooking(alt.slug)}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm transition hover:bg-ui-soft"
                      >
                        <span><span className="font-semibold">{alt.name}</span> <span className="text-ui-muted">· {alt.priceNight} night</span></span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          {result?.status === "unknown" ? (
            <p className="mt-4 text-sm text-ui-muted">
              We couldn&apos;t confirm these dates automatically. Send a booking request and we&apos;ll confirm on call or WhatsApp.
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onPointerMove={glow}
          onClick={ready ? () => continueBooking() : check}
          disabled={checking}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[radial-gradient(circle_at_var(--x,50%)_var(--y,50%),#2F7A62_0%,#1E4A3C_55%,#163528_100%)] text-base font-semibold text-white transition-[transform,filter] active:scale-[0.98] disabled:opacity-70"
        >
          {checking ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : null}
          {ready ? "Reserve" : checking ? "Checking…" : "Check availability"}
        </button>
        <p className="mt-3 text-center text-sm">You won&apos;t be charged yet</p>

        {nights && rate ? (
          <dl className="mt-6 space-y-3 text-base">
            <div className="flex justify-between">
              <dt className="underline underline-offset-2">{room.priceNight} x {nights} night{nights === 1 ? "" : "s"}</dt>
              <dd>{rupees(total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="underline underline-offset-2">Tea, coffee &amp; milk</dt>
              <dd>₹0</dd>
            </div>
            <div className="flex justify-between border-t border-ui-hair pt-5 font-semibold">
              <dt className="font-serif text-xl font-bold">Total</dt>
              <dd className="font-serif text-xl font-bold text-emerald">{rupees(total)}</dd>
            </div>
          </dl>
        ) : null}

        <a
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex h-12 items-center justify-center gap-2 rounded-[10px] border border-gold text-[15px] font-semibold text-emerald transition hover:bg-gold/10"
        >
          <MessageCircle className="h-[18px] w-[18px] text-[#25D366]" aria-hidden="true" /> Ask on WhatsApp
        </a>
      </div>
    </div>
  );
}

/** Real perks of booking here — no invented discounts. */
const PERKS = [
  {
    icon: BadgeIndianRupee,
    title: `Confirm with just ₹${siteConfig.advanceAmount}`,
    body: "Pay the rest at check-in, or pay at the villa.",
  },
  {
    icon: Coffee,
    title: "Tea, coffee & milk included",
    body: "In every room, with mineral water and WiFi.",
  },
  {
    icon: ShieldCheck,
    title: "Best price guarantee",
    body: "Honest, transparent rates when you book with us.",
  },
];
