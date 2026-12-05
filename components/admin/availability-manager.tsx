"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Ban, CalendarCheck2, ChevronLeft, ChevronRight, Loader2, Unlock, X } from "lucide-react";
import { toast } from "sonner";
import { createBlockAction, deleteBlockAction } from "@/app/admin/(panel)/availability/actions";
import { cn } from "@/lib/utils";

export type ManagedRange = {
  id: number;
  checkIn: string;
  checkOut: string;
  kind: string; // "block" | "booking"
  notes?: string | null;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const REASONS = ["Offline booking", "Maintenance", "Family use"];

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s: string) => new Date(`${s}T00:00:00`);
const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
};
const nice = (s: string) => parse(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const nightsBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86_400_000);

/** The range covering this night (check-out day itself is free). */
function rangeOn(date: string, ranges: ManagedRange[]) {
  return ranges.find((r) => r.checkIn <= date && date < r.checkOut);
}

/**
 * Tap-to-block availability tool. The owner taps the first and last night
 * the room is NOT available and presses one button — no typing dates.
 * Tapping a red (blocked) night offers to unblock it.
 */
export function AvailabilityManager({
  roomId,
  roomName,
  ranges,
}: {
  roomId: number;
  roomName: string;
  ranges: ManagedRange[];
}) {
  const today = ymd(new Date());
  const [offset, setOffset] = useState(0);
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [picked, setPicked] = useState<ManagedRange | null>(null);
  const [pending, startTransition] = useTransition();

  const months = useMemo(() => {
    const base = new Date();
    return [0, 1].map((i) => new Date(base.getFullYear(), base.getMonth() + offset + i, 1));
  }, [offset]);

  // Selection = nights start..end inclusive → checkout is the morning after `end`.
  const lastNight = end ?? start;
  const checkOut = lastNight ? addDays(lastNight, 1) : null;
  const nights = start && checkOut ? nightsBetween(start, checkOut) : 0;
  const clash = Boolean(start && checkOut && ranges.some((r) => r.checkIn < checkOut && r.checkOut > start));

  function clearSelection() {
    setStart(null);
    setEnd(null);
    setReason("");
  }

  function tap(date: string) {
    const existing = rangeOn(date, ranges);
    if (existing) {
      clearSelection();
      setPicked(existing);
      return;
    }
    setPicked(null);
    if (!start || end) {
      setStart(date);
      setEnd(null);
    } else if (date < start) {
      setStart(date);
    } else {
      setEnd(date);
    }
  }

  function block() {
    if (!start || !checkOut) return;
    const fd = new FormData();
    fd.set("roomId", String(roomId));
    fd.set("checkIn", start);
    fd.set("checkOut", checkOut);
    fd.set("reason", reason || "Not available");
    startTransition(async () => {
      const res = await createBlockAction({}, fd);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success(`${roomName} is closed from ${nice(start)} to ${nice(lastNight!)}.`);
        clearSelection();
      }
    });
  }

  function unblock(range: ManagedRange) {
    const fd = new FormData();
    fd.set("id", String(range.id));
    startTransition(async () => {
      await deleteBlockAction(fd);
      setPicked(null);
      toast.success(`${roomName} is open again from ${nice(range.checkIn)} to ${nice(addDays(range.checkOut, -1))}.`);
    });
  }

  // Free nights in the next 30 days, for the summary line.
  const freeNext30 = useMemo(() => {
    let free = 0;
    for (let k = 0; k < 30; k++) if (!rangeOn(addDays(today, k), ranges)) free++;
    return free;
  }, [ranges, today]);

  function dayState(date: string) {
    const r = rangeOn(date, ranges);
    const inSel = Boolean(start && lastNight && date >= start && date <= lastNight);
    const edge = inSel && (date === start || date === lastNight);
    return { r, inSel, edge };
  }

  const sheetOpen = Boolean(picked || start);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      {/* Calendar */}
      <section className="rounded-2xl border border-ink/[0.08] bg-white p-3 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={() => setOffset((o) => Math.max(0, o - 1))} disabled={offset === 0} aria-label="Previous month" className="grid h-9 w-9 place-items-center rounded-full border border-ink/12 text-ink transition-colors hover:border-ink/30 disabled:opacity-30">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="grid flex-1 text-center sm:grid-cols-2">
            {months.map((first, i) => (
              <p key={i} className={cn("text-[15px] font-semibold text-ink", i === 1 && "hidden sm:block")}>
                {MONTHS[first.getMonth()]} {first.getFullYear()}
              </p>
            ))}
          </div>
          <button type="button" onClick={() => setOffset((o) => o + 1)} aria-label="Next month" className="grid h-9 w-9 place-items-center rounded-full border border-ink/12 text-ink transition-colors hover:border-ink/30">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 grid gap-6 sm:grid-cols-2">
          {months.map((first, i) => {
            const year = first.getFullYear();
            const month = first.getMonth();
            const days = new Date(year, month + 1, 0).getDate();
            const lead = first.getDay();
            return (
              <div key={`${year}-${month}`} className={cn(i === 1 && "hidden sm:block")}>
                <div className="grid grid-cols-7 text-center text-[11px] font-medium text-ink/45">
                  {WEEKDAYS.map((d) => <span key={d} className="py-1">{d.slice(0, 2)}</span>)}
                </div>
                <div className="grid grid-cols-7 gap-y-1">
                  {Array.from({ length: lead }, (_, k) => <span key={`b${k}`} />)}
                  {Array.from({ length: days }, (_, k) => {
                    const date = ymd(new Date(year, month, k + 1));
                    const past = date < today;
                    const { r, inSel, edge } = dayState(date);
                    return (
                      <div key={date} className={cn("px-0.5", inSel && !edge && "bg-emerald/10", inSel && date === start && "rounded-l-full bg-emerald/10", inSel && date === lastNight && "rounded-r-full bg-emerald/10")}>
                        <button
                          type="button"
                          disabled={past}
                          onClick={() => tap(date)}
                          aria-pressed={inSel}
                          aria-label={`${nice(date)}${r ? (r.kind === "block" ? ", not available" : ", guest booking") : ", free"}`}
                          className={cn(
                            "relative mx-auto flex aspect-square w-full max-w-[2.75rem] items-center justify-center rounded-full text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40",
                            past
                              ? "cursor-not-allowed text-ink/20"
                              : edge
                                ? "bg-emerald font-semibold text-white"
                                : inSel
                                  ? "font-semibold text-emerald"
                                  : r?.kind === "block"
                                    ? "bg-[#F6DCD8] font-semibold text-[#9F2A20] hover:bg-[#F0C9C3]"
                                    : r
                                      ? "bg-amber-100 font-semibold text-amber-900 hover:bg-amber-200"
                                      : "text-ink hover:bg-cream"
                          )}
                        >
                          {k + 1}
                          {date === today ? <span className={cn("absolute bottom-1 h-1 w-1 rounded-full", edge ? "bg-white" : "bg-emerald")} aria-hidden="true" /> : null}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-ink/[0.07] pt-3 text-xs text-ink/65" aria-label="Calendar key">
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full ring-1 ring-ink/20" />Free</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-amber-100 ring-1 ring-amber-300" />Guest booking</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#F6DCD8] ring-1 ring-[#E3A39B]" />Closed</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-emerald" />Selected</span>
          <span className="ml-auto hidden sm:inline">{freeNext30} of the next 30 nights are free</span>
        </div>
      </section>

      {/* Action panel: a card beside the calendar on computers, a sheet at the bottom on phones. */}
      <div className={cn("lg:sticky lg:top-6", sheetOpen && "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40")}>
        {picked ? (
          <section className="border-ink/[0.08] bg-white p-4 shadow-[0_-12px_30px_-18px_rgba(43,26,22,0.35)] max-lg:rounded-t-2xl max-lg:border-t lg:rounded-2xl lg:border lg:shadow-none sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={cn("text-xs font-semibold", picked.kind === "block" ? "text-[#9F2A20]" : "text-amber-800")}>
                  {picked.kind === "block" ? "Closed for bookings" : "Guest booking"}
                </p>
                <p className="mt-0.5 text-lg font-semibold text-ink">
                  {nice(picked.checkIn)} – {nice(addDays(picked.checkOut, -1))}
                  <span className="ml-1.5 text-sm font-normal text-ink/60">
                    {nightsBetween(picked.checkIn, picked.checkOut)} night{nightsBetween(picked.checkIn, picked.checkOut) === 1 ? "" : "s"}
                  </span>
                </p>
                {picked.notes ? <p className="mt-0.5 text-sm text-ink/65">{picked.notes}</p> : null}
              </div>
              <button type="button" onClick={() => setPicked(null)} aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink/50 hover:bg-cream hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3">
              {picked.kind === "block" ? (
                <button type="button" onClick={() => unblock(picked)} disabled={pending} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald px-4 text-sm font-semibold text-white hover:bg-emerald-dark disabled:opacity-60">
                  {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unlock className="h-4 w-4" />} Open these dates again
                </button>
              ) : (
                <Link href="/admin/bookings?status=upcoming" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald px-4 text-sm font-semibold text-white">
                  <CalendarCheck2 className="h-4 w-4" /> Open in Bookings
                </Link>
              )}
            </div>
          </section>
        ) : start ? (
          <section className="border-ink/[0.08] bg-white p-4 shadow-[0_-12px_30px_-18px_rgba(43,26,22,0.35)] max-lg:rounded-t-2xl max-lg:border-t lg:rounded-2xl lg:border lg:shadow-none sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-ink/60">Close {roomName} for</p>
                <p className="mt-0.5 text-lg font-semibold text-ink">
                  {nice(start)}{lastNight && lastNight !== start ? ` – ${nice(lastNight)}` : ""}
                  <span className="ml-1.5 text-sm font-normal text-ink/60">{nights} night{nights === 1 ? "" : "s"}</span>
                </p>
                {!end ? <p className="mt-0.5 text-xs text-ink/55">Tap another date to add more nights.</p> : null}
              </div>
              <button type="button" onClick={clearSelection} aria-label="Clear selection" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink/50 hover:bg-cream hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            {clash ? <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Some of these nights are already booked or closed. Choose only free dates.</p> : null}
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Reason (optional)">
              {REASONS.map((r) => (
                <button key={r} type="button" onClick={() => setReason(reason === r ? "" : r)} aria-pressed={reason === r} className={cn("h-8 rounded-full border px-3 text-[13px] transition-colors", reason === r ? "border-emerald bg-emerald/10 font-semibold text-ink" : "border-ink/12 text-ink/70 hover:border-ink/30")}>
                  {r}
                </button>
              ))}
            </div>
            <button type="button" onClick={block} disabled={pending || clash} className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#B3261E] px-4 text-sm font-semibold text-white hover:bg-[#9A1F18] disabled:opacity-50">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />} Close for online booking
            </button>
          </section>
        ) : (
          <section className="rounded-2xl border border-ink/[0.08] bg-white p-4 sm:p-5">
            <p className="text-[15px] font-semibold text-ink">{freeNext30} of the next 30 nights are free</p>
            <ol className="mt-3 space-y-2 text-sm text-ink/70">
              <li className="flex gap-2.5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cream text-[11px] font-semibold text-ink">1</span>Tap the first night the room is full.</li>
              <li className="flex gap-2.5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cream text-[11px] font-semibold text-ink">2</span>Tap the last night.</li>
              <li className="flex gap-2.5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cream text-[11px] font-semibold text-ink">3</span><span>Press <span className="font-semibold text-ink">Close for online booking</span>.</span></li>
            </ol>
            <p className="mt-3 border-t border-ink/[0.07] pt-3 text-xs text-ink/55">Tap a closed (red) date to open it again.</p>
          </section>
        )}
      </div>
      {/* Room under the phone sheet so the last week stays tappable. */}
      {sheetOpen ? <div className="h-48 lg:hidden" aria-hidden="true" /> : null}
    </div>
  );
}
