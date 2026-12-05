"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, MessageCircle, Check, Images } from "lucide-react";
import { PhotoViewer } from "@/components/photo-viewer";
import { GuestSelect, parseParty } from "@/components/ui/guest-select";
import { siteConfig, guestOptions, type Room } from "@/lib/site-config";
import {
  DateRangePicker,
  type BlockedRange,
} from "@/components/ui/date-range-picker";
import { BLUR_DATA_URL, cn } from "@/lib/utils";
import { checkRoomAvailability, submitBookingRequest } from "@/app/(site)/booking/actions";
import { submitLead } from "@/app/(site)/lead-actions";

/** The site's guest choices that fit a room: no more adults, and no more people, than it sleeps. */
function guestsFor(capacity: string) {
  const cap = parseParty(capacity);
  if (!cap.adults) return guestOptions;
  const fits = guestOptions.filter((o) => {
    const p = parseParty(o);
    return p.adults <= cap.adults && p.adults + p.children <= cap.adults + cap.children;
  });
  return fits.length ? fits : guestOptions;
}

function overlaps(from: string, to: string, blocked: BlockedRange[]) {
  if (!from || !to) return false;
  return blocked.some((b) => b.from < to && b.to > from);
}

export function BookingForm({
  rooms = siteConfig.rooms,
  blockedRanges = {},
  brandName = siteConfig.name,
  whatsappNumber = siteConfig.phones.e164Primary.replace("+", ""),
}: {
  rooms?: Room[];
  blockedRanges?: Record<string, BlockedRange[]>;
  brandName?: string;
  /** Bare e164 digits (no +) for WhatsApp deep links. */
  whatsappNumber?: string;
}) {
  const router = useRouter();
  const search = useSearchParams();

  const [room, setRoom] = useState(
    search.get("room") ?? rooms[0].slug
  );
  const [checkIn, setCheckIn] = useState(search.get("checkin") ?? "");
  const [checkOut, setCheckOut] = useState(search.get("checkout") ?? "");
  const [guests, setGuests] = useState(search.get("guests") ?? "2 Adults");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [paymentMode, setPaymentMode] = useState("pay_at_homestay");

  // A guest who types their number and then leaves is still worth a call:
  // file it as an unfinished booking once, when they leave the field.
  const leadSent = useRef("");
  function saveUnfinished() {
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (digits.length !== 10 || leadSent.current === digits) return;
    leadSent.current = digits;
    void submitLead({
      name,
      phone,
      email,
      source: "booking_incomplete",
      roomSlug: room,
      checkIn,
      checkOut,
      guests,
      page: "/booking",
    }).catch(() => {});
  }

  const selectedRoom =
    rooms.find((r) => r.slug === room) ?? rooms[0];

  const datesRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const submitErrorRef = useRef<HTMLParagraphElement>(null);
  const [submitError, setSubmitError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  // Arriving from a room page with the room and dates already chosen —
  // skip straight to the guest details instead of making them scroll.
  useEffect(() => {
    if (search.get("room") && search.get("checkin") && search.get("checkout")) {
      const t = window.setTimeout(() => {
        detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        nameRef.current?.focus({ preventScroll: true });
      }, 150);
      return () => window.clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Shows an error and scrolls the guest to where it needs fixing. */
  function fail(message: string, where: "dates" | "phone" | "submit") {
    setSubmitting(false);
    if (where === "dates") {
      setDateError(message);
      setSubmitError(message);
      datesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (where === "phone") {
      setPhoneError(message);
      phoneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      phoneRef.current?.focus({ preventScroll: true });
    } else {
      setSubmitError(message);
      // Wait for the message to render before scrolling to it.
      window.setTimeout(() => submitErrorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    }
  }

  const blockedForRoom = blockedRanges[room] ?? [];

  // If the guest switches to a room whose blocks clash with the dates they
  // already chose, clear those dates so they can't request an unavailable stay.
  useEffect(() => {
    if (overlaps(checkIn, checkOut, blockedForRoom)) {
      setCheckIn("");
      setCheckOut("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room]);

  const inputCls =
    "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink/45 transition-colors focus-visible:border-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/15";

  function buildSummaryParams(bookingId?: number) {
    const id =
      bookingId != null
        ? `SRH-${String(bookingId).padStart(6, "0")}`
        : "SRH-PENDING";
    return new URLSearchParams({
      id,
      name,
      phone,
      room: selectedRoom.name,
      checkin: checkIn,
      checkout: checkOut,
      guests,
      paymentMode,
      total: totalPrice > 0 ? totalPrice.toString() : "",
    });
  }

  const waMessage =
    `Jai Shri Krishna! I'd like to book a stay at ${brandName}.` +
    `\n\nRoom: ${selectedRoom.name} (${selectedRoom.priceNight}/night)` +
    `\nCheck-in: ${checkIn || "—"}\nCheck-out: ${checkOut || "—"}` +
    `\nGuests: ${guests}\nName: ${name || "—"}\nPhone: ${phone || "—"}` +
    (notes ? `\nNotes: ${notes}` : "");

  const [dateError, setDateError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSubmitError("");
    setPhoneError("");
    if (!checkIn || !checkOut) {
      fail("Please choose your check-in and check-out dates.", "dates");
      return;
    }
    if (overlaps(checkIn, checkOut, blockedForRoom)) {
      fail("Some of those dates are already booked. Please pick another range.", "dates");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      fail("Please enter a valid 10-digit mobile number.", "phone");
      return;
    }
    setDateError("");
    setSubmitting(true);

    // Live check — the calendar's booked dates may be a little out of date.
    const live = await checkRoomAvailability({ roomSlug: room, checkIn, checkOut });
    if (live.status === "booked") {
      const alt = live.alternatives.map((a) => a.name).join(", ");
      fail(
        `${selectedRoom.name} was just booked for these dates.${alt ? ` Free for your dates: ${alt}.` : " Please choose other dates."}`,
        "dates",
      );
      return;
    }

    try {
      if (paymentMode === "online") {
        // Razorpay flow
        const res = await fetch("/api/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roomSlug: room,
            checkIn,
            checkOut,
            guests,
            name,
            phone,
            email,
            notes,
          }),
        });
        
        const data = await res.json();
        if (!res.ok) {
          fail(data.error || "We couldn't start the payment. Please try again.", "submit");
          return;
        }

        const loadScript = () => {
          return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
          });
        };

        const loaded = await loadScript();
        if (!loaded) {
          fail("The payment window couldn't load. Please check your internet and try again.", "submit");
          return;
        }

        const options = {
          key: data.key,
          amount: data.amount,
          currency: data.currency,
          name: brandName,
          description: `Advance for ${selectedRoom.name}`,
          order_id: data.orderId,
          handler: async function (response: any) {
            const verifyRes = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.ok) {
              const params = buildSummaryParams(
                verifyData.bookingId ?? data.bookingId
              );
              params.set("paymentStatus", "paid");
              if (verifyData.clash) params.set("review", "1");
              router.push(`/booking/success?${params.toString()}`);
            } else {
              fail("We couldn't verify your payment. If money was deducted, please call us — we'll sort it out.", "submit");
            }
          },
          prefill: {
            name: name,
            email: email,
            contact: phone,
          },
          theme: {
            color: "#6E1F22",
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on("payment.failed", function (response: any) {
          fail(response.error?.description || "Payment failed. Please try again.", "submit");
        });
        rzp.open();
        return; // wait for handler
      } else {
        // Pay at villa flow
        const result = await submitBookingRequest({
          roomSlug: room,
          checkIn,
          checkOut,
          guests,
          name,
          phone,
          email,
          notes,
          paymentMode,
        });

        if (!result.ok) {
          const friendly =
            result.error === "invalid"
              ? "Please check your details and try again."
              : "We couldn't submit your request just now. Please call or message us on WhatsApp and we'll book it for you.";
          fail(friendly, "submit");
          return;
        }
        
        const params = buildSummaryParams(result.bookingId);
        router.push(`/booking/success?${params.toString()}`);
      }
    } catch (err) {
      fail("Something went wrong. Please try again, or book on WhatsApp.", "submit");
    }
  }

  // Calculate nights
  const nights = checkIn && checkOut
    ? Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)))
    : 0;

  // Get numeric price from priceNight string like "₹2,500"
  const numericPrice = parseInt(selectedRoom.priceNight.replace(/[^0-9]/g, ""), 10) || 0;
  const totalPrice = nights * numericPrice;

  const online = paymentMode === "online";

  // Which room's photos are open in the viewer, if any.
  const [viewing, setViewing] = useState<Room | null>(null);
  const photosOf = (r: Room) =>
    Array.from(new Set([r.image, ...(r.gallery ?? [])])).map((src, i) => ({ src, alt: i ? `${r.name} photo ${i + 1}` : r.alt }));
  const advance = siteConfig.advanceAmount;
  const card = "rounded-[1.25rem] border border-ink/[0.08] bg-white p-5 sm:p-6";

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-8">
      {/* LEFT — the four steps */}
      <div className="flex min-w-0 flex-col gap-5">
        {/* 1. Dates and guests */}
        <section ref={datesRef} className={cn(card, "scroll-mt-28")}>
          <StepTitle n={1}>Dates and guests</StepTitle>
          <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">Dates</span>
              <DateRangePicker
                checkIn={checkIn}
                checkOut={checkOut}
                blocked={blockedForRoom}
                onChange={(ci, co) => {
                  setCheckIn(ci);
                  setCheckOut(co);
                  setDateError("");
                  setSubmitError("");
                }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">Guests</span>
              <GuestSelect appearance="field" value={guests} options={guestsFor(selectedRoom.guests)} onChange={setGuests} />
            </div>
          </div>
          {dateError ? (
            <p role="alert" className="mt-3 flex items-start gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{dateError}</p>
          ) : (
            <p className="mt-3 text-sm text-ink/60">Greyed-out dates are already booked for {selectedRoom.name}.</p>
          )}
        </section>

        {/* 2. Room */}
        <section className={card}>
          <StepTitle n={2}>Room</StepTitle>
          <p className="mt-1 text-sm text-ink/60">Tap a photo to see the room.</p>
          <div role="radiogroup" aria-label="Room" className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {rooms.map((r) => {
              const on = room === r.slug;
              const capacity = r.guests || r.features.find((f) => /guest/i.test(f));
              const acLabel = r.features.find((f) => /^(non[\s-]?)?ac$/i.test(f.trim()));
              return (
                <div
                  key={r.slug}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-2 transition-colors",
                    on ? "border-emerald bg-[#FBF3F1]" : "border-ink/10 hover:border-ink/25"
                  )}
                >
                  {/* The photo opens the room's photos; the rest of the row picks the room. */}
                  <button
                    type="button"
                    onClick={() => setViewing(r)}
                    aria-label={`See photos of ${r.name}`}
                    className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-cream-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <Image src={r.image} alt="" fill loading="lazy" sizes="80px" placeholder="blur" blurDataURL={BLUR_DATA_URL} className="object-cover" />
                    <span className="absolute bottom-1 right-1 inline-flex items-center gap-0.5 rounded-md bg-[#120a08]/70 px-1 py-0.5 text-[10px] font-semibold leading-none text-white">
                      <Images className="h-3 w-3" aria-hidden="true" />
                      {photosOf(r).length}
                    </span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setRoom(r.slug)}
                    className="flex min-w-0 flex-1 items-center gap-3 self-stretch text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{r.name}</span>
                      <span className="block truncate text-xs text-ink/60">
                        {[acLabel, capacity].filter(Boolean).join(", ")}
                      </span>
                      <span className="mt-0.5 block text-sm">
                        <span className="font-semibold text-sindoor">{r.priceNight}</span>
                        <span className="text-ink/60"> / night</span>
                      </span>
                    </span>
                    <span
                      className={cn(
                        "mr-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                        on ? "border-emerald bg-emerald text-cream-light" : "border-ink/25"
                      )}
                      aria-hidden="true"
                    >
                      {on ? <Check className="h-3.5 w-3.5" /> : null}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Your details */}
        <section id="your-details" ref={detailsRef} className={cn(card, "scroll-mt-28")}>
          <StepTitle n={3}>Your details</StepTitle>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              Full name
              <input ref={nameRef} required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Your name" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              Mobile number
              <input
                ref={phoneRef}
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError("");
                }}
                onBlur={saveUnfinished}
                aria-invalid={phoneError ? true : undefined}
                className={cn(inputCls, phoneError && "border-red-400 ring-1 ring-red-300")}
                placeholder="10-digit number"
              />
              {phoneError ? <span role="alert" className="text-xs font-medium text-red-600">{phoneError}</span> : null}
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink sm:col-span-2">
              <span>Email <span className="font-normal text-ink/50">(optional)</span></span>
              <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink sm:col-span-2">
              <span>Anything we should know? <span className="font-normal text-ink/50">(optional)</span></span>
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={cn(inputCls, "resize-y")} placeholder="Arrival time, a taxi from the station, an extra bed…" />
            </label>
          </div>
        </section>

        {/* 4. Payment */}
        <section className={card}>
          <StepTitle n={4}>Payment</StepTitle>
          <div role="radiogroup" aria-label="Payment" className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {[
              { id: "pay_at_homestay", title: "Pay at the villa", sub: "No advance. We call you to confirm." },
              { id: "online", title: `Pay ₹${advance} now`, sub: "Confirmed instantly. The rest at check-in." },
            ].map((o) => {
              const on = paymentMode === o.id;
              return (
                <label
                  key={o.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold",
                    on ? "border-emerald bg-[#FBF3F1]" : "border-ink/10 hover:border-ink/25"
                  )}
                >
                  <input type="radio" name="paymentMode" value={o.id} checked={on} onChange={() => setPaymentMode(o.id)} className="mt-1 accent-emerald" />
                  <span>
                    <span className="block font-semibold text-ink">{o.title}</span>
                    <span className="block text-sm text-ink/65">{o.sub}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      {/* RIGHT — summary and the one button */}
      <aside className="min-w-0 lg:sticky lg:top-24">
        <div className={card}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setViewing(selectedRoom)}
              aria-label={`See photos of ${selectedRoom.name}`}
              className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-cream-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <Image src={selectedRoom.image} alt={selectedRoom.alt} fill sizes="80px" placeholder="blur" blurDataURL={BLUR_DATA_URL} className="object-cover" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-serif text-[1.4rem] font-semibold leading-tight text-ink">{selectedRoom.name}</p>
              <p className="text-sm text-ink/60">{selectedRoom.priceNight} / night</p>
            </div>
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-ink/[0.07] pt-4 text-[0.95rem]">
            <Row label="Check-in" value={niceDate(checkIn)} />
            <Row label="Check-out" value={niceDate(checkOut)} />
            <Row label="Guests" value={guests} />
            {nights > 0 ? <Row label={`${selectedRoom.priceNight} x ${nights} night${nights > 1 ? "s" : ""}`} value={`₹${totalPrice.toLocaleString("en-IN")}`} /> : null}
          </dl>

          <div className="mt-4 flex items-baseline justify-between border-t border-ink/[0.07] pt-4">
            <span className="font-semibold text-ink">Total</span>
            <span className="font-serif text-[1.6rem] font-semibold text-ink">{totalPrice > 0 ? `₹${totalPrice.toLocaleString("en-IN")}` : "—"}</span>
          </div>
          {totalPrice > 0 ? (
            <p className="mt-1 text-right text-sm text-ink/60">
              {online
                ? `₹${advance} now, ₹${Math.max(0, totalPrice - advance).toLocaleString("en-IN")} at check-in`
                : "Pay at the villa when you arrive"}
            </p>
          ) : null}

          {submitError ? (
            <p ref={submitErrorRef} role="alert" className="mt-4 flex scroll-mt-28 items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {submitError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald text-base font-semibold text-cream-light transition-colors hover:bg-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:opacity-70"
          >
            {submitting ? "Sending…" : online ? `Pay ₹${advance} and book` : "Request booking"}
          </button>
          <a
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-emerald/70 text-sm font-semibold text-ink transition-colors hover:bg-[#F6E4E1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Book on WhatsApp instead
          </a>
          <p className="mt-3 text-center text-xs text-ink/55">Free cancellation up to 24 hours before check-in.</p>
        </div>
      </aside>

      <PhotoViewer
        open={viewing !== null}
        title={viewing?.name ?? ""}
        photos={viewing ? photosOf(viewing) : []}
        onClose={() => setViewing(null)}
      />
    </form>
  );
}

/** A numbered step: the form really is done in this order. */
function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 font-serif text-[1.4rem] font-semibold leading-tight text-ink">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald font-sans text-xs font-semibold text-cream-light">{n}</span>
      {children}
    </h2>
  );
}

/** "2026-12-20" → "Sun, 20 Dec"; empty stays a dash. */
function niceDate(d: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return "—";
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-ink/65">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}
