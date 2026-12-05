"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Guest picker styled like the date picker's "clean" fields: a labelled field
 * that opens a cream card listing the choices, in place of the browser's own
 * dropdown (which ignores the site's fonts and colours). Keyboard: arrows move,
 * Enter/Space pick, Escape or Tab close.
 */
export function GuestSelect({
  value,
  options,
  onChange,
  label = "Guests",
  className,
}: {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => Math.max(0, options.indexOf(value)));
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const listId = `${id}-list`;
  const labelId = `${id}-label`;

  // close on outside click
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // keep the highlighted option in view
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function show() {
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  }

  function pick(i: number) {
    const next = options[i];
    if (next !== undefined) onChange(next);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => Math.min(options.length - 1, i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => Math.max(0, i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        pick(active);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  }

  return (
    <div ref={ref} className={cn("relative", open && "z-40", className)}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${id}-value`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        className={cn(
          "relative -mt-px flex w-full flex-col gap-0.5 rounded-b-[10px] border bg-cream-light px-3 py-2.5 pr-10 text-left transition-colors focus-visible:outline-none",
          open ? "z-10 border-emerald ring-1 ring-emerald" : "border-gold/50 focus-visible:z-10 focus-visible:border-emerald focus-visible:ring-1 focus-visible:ring-emerald"
        )}
      >
        <span id={labelId} className="text-[10px] font-extrabold uppercase tracking-[0.04em]">
          {label}
        </span>
        <span id={`${id}-value`} className="text-sm">
          {value}
        </span>
        <ChevronDown
          className={cn(
            "pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 transition-transform duration-200",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-[16px] border border-ui-line bg-cream-light p-1.5 shadow-float"
        >
          {options.map((o, i) => {
            const selected = o === value;
            return (
              <li
                key={o}
                id={`${id}-opt-${i}`}
                data-index={i}
                role="option"
                aria-selected={selected}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(i)}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-sm transition-colors",
                  i === active && "bg-ui-soft",
                  selected && "font-semibold text-emerald"
                )}
              >
                {o}
                {selected ? <Check className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" /> : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
