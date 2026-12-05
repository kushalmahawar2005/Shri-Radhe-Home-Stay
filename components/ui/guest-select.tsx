"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/** "3 Adults + 1 Child" → { adults: 3, children: 1 }. */
export function parseParty(label: string) {
  const adults = Number(/(\d+)\s*adult/i.exec(label)?.[1] ?? 0);
  const children = Number(/(\d+)\s*child/i.exec(label)?.[1] ?? 0);
  return { adults, children };
}

/** { adults: 2, children: 1 } → "2 Adults + 1 Child", the format bookings store. */
export function formatParty(adults: number, children: number) {
  const a = `${adults} Adult${adults === 1 ? "" : "s"}`;
  return children ? `${a} + ${children} Child${children === 1 ? "" : "ren"}` : a;
}

/** The most adults, and the most people in all, that any of the listed choices allows. */
function limitsFrom(options: readonly string[]) {
  let maxAdults = 1;
  let maxGuests = 1;
  for (const o of options) {
    const p = parseParty(o);
    maxAdults = Math.max(maxAdults, p.adults);
    maxGuests = Math.max(maxGuests, p.adults + p.children);
  }
  return { maxAdults, maxGuests };
}

/**
 * Guest picker: a labelled field that opens a small card with two counters,
 * adults and children. The limits come from `options` (the room's or the
 * site's guest choices): never more adults, or more people in all, than they
 * allow. The value stays a plain label such as "2 Adults + 1 Child".
 */
export function GuestSelect({
  value,
  options,
  onChange,
  label = "Guests",
  appearance = "clean",
  className,
}: {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  label?: string;
  /** "clean": joined under the date picker. "bar": the home page search pill. "field": a standalone form field. */
  appearance?: "clean" | "bar" | "field";
  className?: string;
}) {
  const bar = appearance === "bar";
  const field = appearance === "field";
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const labelId = `${id}-label`;
  const panelId = `${id}-panel`;

  const { maxAdults, maxGuests } = limitsFrom(options);
  const current = parseParty(value);
  const adults = Math.min(Math.max(1, current.adults || 1), maxAdults);
  const children = Math.min(current.children, Math.max(0, maxGuests - adults));

  // If the limits shrink (another room was picked), bring the value back inside them.
  useEffect(() => {
    const fitted = formatParty(adults, children);
    if (fitted !== value) onChange(fitted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxAdults, maxGuests]);

  // Close on a click outside, or Escape.
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  function set(a: number, c: number) {
    onChange(formatParty(a, c));
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    }
  }

  const rows = [
    {
      key: "adults",
      title: "Adults",
      sub: "Ages 13 and up",
      n: adults,
      canDown: adults > 1,
      canUp: adults < maxAdults && adults + children < maxGuests,
      down: () => set(adults - 1, children),
      up: () => set(adults + 1, children),
    },
    {
      key: "children",
      title: "Children",
      sub: "Ages 2 to 12",
      n: children,
      canDown: children > 0,
      canUp: adults + children < maxGuests,
      down: () => set(adults, children - 1),
      up: () => set(adults, children + 1),
    },
  ];

  const stepper =
    "grid h-9 w-9 place-items-center rounded-full border border-ink/20 text-ink transition-colors hover:border-ink/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-ink/20";

  return (
    <div ref={ref} onKeyDown={onKeyDown} className={cn("relative", open && "z-40", className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        aria-labelledby={`${labelId} ${id}-value`}
        className={cn(
          bar
            ? cn(
                "relative flex w-full flex-col gap-0.5 rounded-2xl px-5 py-3 pr-12 text-left transition-[background-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold md:rounded-full md:px-7 md:py-2.5",
                open ? "bg-cream-alt" : "bg-cream-light/70 hover:bg-cream-light md:bg-transparent md:hover:bg-cream-light"
              )
            : field
              ? cn(
                  "relative flex w-full items-center rounded-xl border bg-white px-3.5 py-2.5 pr-10 text-left text-base text-ink transition-colors focus-visible:outline-none",
                  open ? "border-emerald ring-2 ring-emerald/15" : "border-ink/15 focus-visible:border-emerald focus-visible:ring-2 focus-visible:ring-emerald/15"
                )
              : cn(
                  "relative -mt-px flex w-full flex-col gap-0.5 rounded-b-[10px] border bg-cream-light px-3 py-2.5 pr-10 text-left transition-colors focus-visible:outline-none",
                  open ? "z-10 border-emerald ring-1 ring-emerald" : "border-gold/50 focus-visible:z-10 focus-visible:border-emerald focus-visible:ring-1 focus-visible:ring-emerald"
                )
        )}
      >
        <span
          id={labelId}
          className={cn(bar ? "text-[0.8rem] font-semibold leading-5 text-ui-muted" : "text-xs font-semibold", field && "sr-only")}
        >
          {label}
        </span>
        <span id={`${id}-value`} className={bar ? "text-[0.98rem] font-medium leading-6 text-ink" : field ? "" : "text-sm"}>
          {formatParty(adults, children)}
        </span>
        <ChevronDown
          className={cn(
            "pointer-events-none absolute top-1/2 h-5 w-5 -translate-y-1/2 transition-transform duration-200",
            bar ? "right-5 text-ink/60" : "right-3 text-ink/60",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-labelledby={labelId}
          className={cn(
            "absolute inset-x-0 top-full z-30 mt-2 rounded-[16px] border border-ui-line bg-white p-4 shadow-float",
            bar && "mt-3 min-w-[16rem] rounded-[18px]"
          )}
        >
          <ul className="divide-y divide-ink/[0.07]">
            {rows.map((r) => (
              <li key={r.key} className="flex items-center justify-between gap-4 py-3 first:pt-0">
                <div>
                  <p className="text-[0.95rem] font-semibold text-ink">{r.title}</p>
                  <p className="text-xs text-ink/60">{r.sub}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={r.down} disabled={!r.canDown} aria-label={`Fewer ${r.title.toLowerCase()}`} className={stepper}>
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="w-5 text-center text-base font-semibold tabular-nums text-ink" aria-live="polite">
                    {r.n}
                  </span>
                  <button type="button" onClick={r.up} disabled={!r.canUp} aria-label={`More ${r.title.toLowerCase()}`} className={stepper}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-1 flex items-center justify-between gap-3 border-t border-ink/[0.07] pt-3">
            <p className="text-xs text-ink/60">Up to {maxGuests} guests in a room</p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              className="rounded-full bg-emerald px-4 py-1.5 text-sm font-semibold text-cream-light transition-colors hover:bg-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Done
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
