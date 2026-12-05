"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Plus, X } from "lucide-react";
import { AmenityIcon } from "@/components/amenity-icon";
import { cn } from "@/lib/utils";

const PREVIEW = 8;

/**
 * "What this room offers": the first eight amenities as a two-column lattice
 * (icon over label on phones, beside it on wider screens), and every one of
 * them, grouped, in a dialog.
 */
export function AmenitiesSection({
  room,
  property,
}: {
  /** In the room itself. */
  room: string[];
  /** Shared across the villa. */
  property: string[];
}) {
  const all = [...room, ...property];
  const groups = [
    { title: "In this room", items: room },
    { title: "At the villa", items: property },
  ].filter((g) => g.items.length);

  return (
    <div>
      <ul className="grid grid-cols-2 border-y border-gold/30">
        {all.slice(0, PREVIEW).map((a, i) => (
          <li
            key={a}
            className={cn(
              "flex items-center gap-2.5 py-3 pr-2 sm:gap-4 sm:py-4",
              i % 2 === 1 && "border-l border-ui-hair pl-3 sm:pl-6",
              i > 1 && "border-t border-ui-hair"
            )}
          >
            <AmenityIcon label={a} className="h-6 w-6 sm:h-7 sm:w-7 [&>svg]:h-5 [&>svg]:w-5 sm:[&>svg]:h-6 sm:[&>svg]:w-6" />
            <span className="text-[13.5px] font-medium leading-snug text-ink sm:text-[15px]">{a}</span>
          </li>
        ))}
      </ul>

      {all.length > PREVIEW ? (
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <button
              type="button"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-[15px] font-semibold text-emerald transition hover:border-emerald hover:bg-cream-light"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Show all {all.length} amenities
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed inset-x-0 bottom-0 top-10 z-[71] flex flex-col rounded-t-[16px] bg-cream-light text-ui shadow-float focus:outline-none sm:inset-x-auto sm:left-1/2 sm:top-1/2 sm:max-h-[85vh] sm:w-[min(40rem,calc(100vw-3rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[16px]"
            >
              <div className="flex items-center justify-between px-6 pt-5">
                <Dialog.Close asChild>
                  <button type="button" aria-label="Close" className="-ml-2 grid h-9 w-9 place-items-center rounded-full transition hover:bg-ui-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui">
                    <X className="h-5 w-5" />
                  </button>
                </Dialog.Close>
              </div>
              <div className="overflow-y-auto px-6 pb-8 pt-2">
                <Dialog.Title className="font-serif text-[32px] font-bold">What this room offers</Dialog.Title>
                {groups.map((g) => (
                  <section key={g.title} className="mt-7">
                    <h3 className="font-serif text-xl font-bold">{g.title}</h3>
                    <ul className="mt-1 divide-y divide-ui-hair">
                      {g.items.map((a) => (
                        <AmenityRow key={a} label={a} className="py-5" />
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      ) : null}
    </div>
  );
}

function AmenityRow({ label, className }: { label: string; className?: string }) {
  return (
    <li className={cn("flex items-center gap-4 text-base text-ui", className)}>
      <AmenityIcon label={label} />
      {label}
    </li>
  );
}
