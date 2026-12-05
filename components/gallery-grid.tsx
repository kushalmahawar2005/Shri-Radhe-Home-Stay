"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { galleryImages as defaultGalleryImages, type GalleryImage } from "@/lib/site-config";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

/** "Radhika Rajkunj" → "radhika-rajkunj", for section anchors. */
const anchor = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** What the gallery shows beside a room's name, so a photo leads straight to booking. */
export type GalleryRoomInfo = {
  name: string;
  slug: string;
  priceNight: string;
  guests: string;
  ac: boolean;
};

/** Photos shown per room before the "+N" tile; the rest open in the viewer. */
const VISIBLE = 5;

/**
 * Tile spans for a room's visible photos. The first photo is large; the rest
 * fill the remaining slots so every room closes as a clean rectangle on wide
 * screens, whether it has two photos or twenty.
 */
function spans(count: number): string[] {
  const big = "col-span-2 row-span-2";
  if (count <= 1) return [big];
  if (count === 2) return [big, "col-span-2 row-span-2"];
  if (count === 3) return [big, "col-span-2", "col-span-2"];
  if (count === 4) return [big, "", "", "col-span-2"];
  return [big, "", "", "", ""];
}

export function GalleryGrid({
  images: allImages = defaultGalleryImages,
  rooms = [],
}: {
  images?: GalleryImage[];
  rooms?: GalleryRoomInfo[];
}) {
  // One section per group, in the order the photos arrive: the server sends
  // rooms in room order (with their current names), then any other group.
  const groups: { name: string; images: GalleryImage[] }[] = [];
  for (const img of allImages) {
    const group = groups.find((g) => g.name === img.category);
    if (group) group.images.push(img);
    else groups.push({ name: img.category, images: [img] });
  }

  // The open photo: which room, and which of its photos.
  const [open, setOpen] = useState<{ g: number; i: number } | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (d: number) =>
      setOpen((o) => {
        if (!o) return o;
        const n = groups[o.g].images.length;
        return { g: o.g, i: (o.i + d + n) % n };
      }),
    // groups is rebuilt from the same props each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allImages]
  );

  // Keyboard: arrows move, Escape closes. The page underneath stays still.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, close, step]);

  // Which room is on screen, so its button in the bar is marked.
  const [onScreen, setOnScreen] = useState<string | null>(null);
  const names = groups.map((g) => g.name).join("|");
  useEffect(() => {
    const sections = names.split("|").map((n) => document.getElementById(anchor(n))).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setOnScreen(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [names]);

  const current = open ? groups[open.g]?.images[open.i] : null;
  let shown = 0;

  return (
    <div className="min-w-0">
      {/* Jump to a room. Stays under the header while the photos scroll by. */}
      {groups.length > 1 ? (
        <nav
          aria-label="Rooms"
          className="sticky top-[64px] z-20 -mx-5 mb-5 mt-3 flex justify-start bg-cream/95 px-5 py-2 backdrop-blur sm:top-[72px] sm:-mx-8 sm:mb-6 sm:mt-4 sm:justify-center sm:px-8 sm:py-2.5"
        >
          <ul className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-ink/10 bg-white p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {groups.map((group) => {
              const on = onScreen === anchor(group.name);
              return (
                <li key={group.name} className="shrink-0">
                  <a
                    href={`#${anchor(group.name)}`}
                    aria-current={on ? "location" : undefined}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                      on ? "bg-emerald text-cream-light" : "text-ink hover:bg-cream-alt"
                    )}
                  >
                    {group.name}
                    <span className={cn("tabular-nums", on ? "text-cream-light/70" : "text-ink/45")}>{group.images.length}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}

      <div className="flex flex-col gap-9 sm:gap-14">
        {groups.map((group, g) => {
          const room = rooms.find((r) => r.name === group.name);
          const visible = group.images.slice(0, VISIBLE);
          const rest = group.images.length - visible.length;
          const layout = spans(visible.length);
          return (
            <section
              key={group.name}
              id={anchor(group.name)}
              aria-labelledby={`gallery-${anchor(group.name)}`}
              className="scroll-mt-32 sm:scroll-mt-40"
            >
              {/* Room name on the left; price and a link to the room on the right. */}
              <div className="flex items-end justify-between gap-x-4 gap-y-2 sm:flex-wrap sm:gap-x-6">
                <div>
                  <h2
                    id={`gallery-${anchor(group.name)}`}
                    className="font-serif text-[1.55rem] font-semibold leading-none text-ink sm:text-[2.4rem]"
                  >
                    {group.name}
                  </h2>
                  <p className="mt-1.5 text-[13px] text-ui-muted sm:mt-2 sm:text-sm">
                    {room ? (
                      <>
                        <span className="font-semibold text-sindoor sm:hidden">{room.priceNight}</span>
                        <span className="sm:hidden"> / night · </span>
                        {room.ac ? "AC" : "Non-AC"}
                        <span className="hidden sm:inline"> · Up to {room.guests}</span>
                        {" · "}
                      </>
                    ) : null}
                    {group.images.length} photo{group.images.length === 1 ? "" : "s"}
                  </p>
                </div>
                {room ? (
                  <div className="flex shrink-0 items-center gap-4">
                    <p className="hidden text-sm text-ui-muted sm:block">
                      <span className="text-xl font-bold text-sindoor">{room.priceNight}</span> / night
                    </p>
                    <Link
                      href={`/rooms/${room.slug}`}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald/70 px-3.5 py-1.5 text-[13px] font-semibold text-ink transition-colors sm:px-4 sm:py-2 sm:text-sm hover:bg-[#F6E4E1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      View room <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                ) : null}
              </div>

              {/* One large photo and up to four small ones; the last small one
                  says how many more there are. */}
              <div className="mt-3 grid auto-rows-[6.5rem] grid-cols-2 gap-1.5 sm:mt-5 sm:auto-rows-[10rem] sm:grid-cols-4 sm:gap-3 lg:auto-rows-[12.5rem]">
                {visible.map((img, i) => {
                  const eager = shown++ < 5;
                  const more = rest > 0 && i === visible.length - 1;
                  return (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => setOpen({ g, i })}
                      aria-label={more ? `Open all ${group.images.length} photos of ${group.name}` : `Open photo: ${img.alt}`}
                      className={cn(
                        "relative block overflow-hidden rounded-xl bg-cream-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:rounded-2xl",
                        layout[i]
                      )}
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        priority={eager}
                        loading={eager ? undefined : "lazy"}
                        quality={72}
                        sizes={i === 0 ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"}
                        placeholder="blur"
                        blurDataURL={BLUR_DATA_URL}
                        className="object-cover"
                      />
                      {more ? (
                        <span className="absolute inset-0 flex items-center justify-center bg-[#1A0D0B]/55 text-base font-semibold text-cream-light sm:text-lg">
                          +{rest} photos
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Viewer: one photo at a time, with the room's other photos a tap or an arrow key away. */}
      <AnimatePresence>
        {open && current ? (
          <motion.div
            key="viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${groups[open.g].name} photos`}
            className="fixed inset-0 z-[70] flex flex-col bg-[#120a08]"
            onClick={close}
          >
            <div className="flex items-center justify-between px-5 py-4 text-cream-light" onClick={(e) => e.stopPropagation()}>
              <p className="text-sm">
                <span className="font-serif text-lg font-semibold">{groups[open.g].name}</span>
                <span className="ml-3 tabular-nums text-cream-light/60">
                  {open.i + 1} / {groups[open.g].images.length}
                </span>
              </p>
              <button
                type="button"
                aria-label="Close"
                onClick={close}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6 sm:px-20">
              <div className="relative h-full w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
                <Image
                  key={current.src}
                  src={current.src}
                  alt={current.alt}
                  fill
                  priority
                  quality={82}
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  className="object-contain"
                />
              </div>
              {groups[open.g].images.length > 1 ? (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={(e) => {
                      e.stopPropagation();
                      step(-1);
                    }}
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-cream-light transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:left-6"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={(e) => {
                      e.stopPropagation();
                      step(1);
                    }}
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-cream-light transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:right-6"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
