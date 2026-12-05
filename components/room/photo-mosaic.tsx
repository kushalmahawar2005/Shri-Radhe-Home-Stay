"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Grip, LayoutGrid, X } from "lucide-react";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

/**
 * Room photos: one large photo with four smaller ones beside it on wider
 * screens, a swipeable strip on phones. Any photo, or "Show all photos",
 * opens every photo in a full-screen view.
 */
export function PhotoMosaic({ images, name }: { images: string[]; name: string }) {
  // null = closed, "grid" = all photos, number = one photo full size.
  const [view, setView] = useState<null | "grid" | number>(null);
  const tiles = images.slice(1, 5);

  // How the smaller photos share the right half when there are fewer than four.
  const tileSpan = (i: number) => {
    if (tiles.length === 1) return "col-span-2 row-span-2";
    if (tiles.length === 2) return "col-span-2";
    if (tiles.length === 3 && i === 2) return "col-span-2";
    return "";
  };

  return (
    <Dialog.Root open={view !== null} onOpenChange={(o) => setView(o ? "grid" : null)}>
      {/* Phones: swipeable strip */}
      <MobileStrip images={images} name={name} onOpen={(i) => setView(i)} />

      {/* Tablets and up: mosaic */}
      <div className="relative hidden h-[clamp(320px,52vw,500px)] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-[12px] md:grid">
        <PhotoButton
          src={images[0]}
          alt={`${name} — photo 1`}
          className={tiles.length ? "col-span-2 row-span-2" : "col-span-4 row-span-2"}
          sizes="(max-width: 1200px) 50vw, 600px"
          priority
          onClick={() => setView(0)}
        />
        {tiles.map((src, i) => (
          <PhotoButton
            key={src + i}
            src={src}
            alt={`${name} — photo ${i + 2}`}
            className={tileSpan(i)}
            sizes="(max-width: 1200px) 25vw, 300px"
            priority={i < 2}
            onClick={() => setView(i + 1)}
          />
        ))}
        <button
          type="button"
          onClick={() => setView("grid")}
          className="absolute bottom-6 right-6 flex items-center gap-2 rounded-[8px] border border-ui bg-cream-light px-4 py-[7px] text-sm font-semibold text-ui transition hover:bg-ui-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui"
        >
          <Grip className="h-4 w-4" aria-hidden="true" />
          Show all photos
        </button>
      </div>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-cream data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[71] flex flex-col text-ui focus:outline-none"
        >
          {typeof view === "number" ? (
            <Viewer
              images={images}
              name={name}
              index={view}
              onIndex={(i) => setView(i)}
              onGrid={() => setView("grid")}
            />
          ) : (
            <AllPhotos images={images} name={name} onPick={(i) => setView(i)} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function PhotoButton({
  src,
  alt,
  className,
  sizes,
  priority,
  onClick,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${alt}`}
      className={cn("group relative min-h-0 overflow-hidden bg-cream-alt focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-emerald", className)}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder="blur"
        blurDataURL={BLUR_DATA_URL}
        className="object-cover object-[center_60%] transition-[filter,transform] duration-500 group-hover:scale-[1.02] group-hover:brightness-90"
      />
    </button>
  );
}

function MobileStrip({
  images,
  name,
  onOpen,
}: {
  images: string[];
  name: string;
  onOpen: (i: number) => void;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  return (
    <div className="relative -mx-5 md:hidden">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`Open ${name} photo ${i + 1}`}
              className="relative aspect-[1/1.02] min-w-0 flex-[0_0_100%] bg-cream-alt"
            >
              <Image
                src={src}
                alt={`${name} — photo ${i + 1}`}
                fill
                priority={i === 0}
                sizes="100vw"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover object-[center_60%]"
                draggable={false}
              />
            </button>
          ))}
        </div>
      </div>
      {/* Dots and counter sit above the details sheet that overlaps the photo's bottom edge. */}
      {images.length > 1 ? (
        <div className="absolute inset-x-0 bottom-12 flex justify-center gap-1.5">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => emblaApi?.scrollTo(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={selected === i}
              className={cn(
                "h-2 rounded-full bg-white shadow-[0_0_4px_rgba(0,0,0,0.45)] transition-all duration-300",
                selected === i ? "w-5 opacity-100" : "w-2 opacity-60"
              )}
            />
          ))}
        </div>
      ) : null}
      <span className="pointer-events-none absolute bottom-11 right-4 rounded-[6px] bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
        {selected + 1} / {images.length}
      </span>
    </div>
  );
}

function AllPhotos({
  images,
  name,
  onPick,
}: {
  images: string[];
  name: string;
  onPick: (i: number) => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between border-b border-ui-hair px-4 py-3 sm:px-8">
        <Dialog.Close asChild>
          <button
            type="button"
            aria-label="Close photos"
            className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-ui-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        </Dialog.Close>
        <Dialog.Title className="font-serif text-xl font-bold">
          {name} · {images.length} photos
        </Dialog.Title>
        <span className="w-10" aria-hidden="true" />
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-2 p-4 sm:p-8">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => onPick(i)}
              aria-label={`View photo ${i + 1} full size`}
              className={cn(
                "group relative overflow-hidden bg-ui-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ui",
                // Every third photo runs full width, like a photo book.
                i % 3 === 0 ? "col-span-2 aspect-[16/10]" : "aspect-[4/5]"
              )}
            >
              <Image
                src={src}
                alt={`${name} — photo ${i + 1}`}
                fill
                loading={i < 3 ? "eager" : "lazy"}
                sizes="(max-width: 896px) 100vw, 896px"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover transition-[filter] duration-300 group-hover:brightness-90"
              />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function Viewer({
  images,
  name,
  index,
  onIndex,
  onGrid,
}: {
  images: string[];
  name: string;
  index: number;
  onIndex: (i: number) => void;
  onGrid: () => void;
}) {
  const go = useCallback(
    (step: number) => onIndex((index + step + images.length) % images.length),
    [index, images.length, onIndex]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const arrow =
    "grid h-11 w-11 place-items-center rounded-full border border-white/30 text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";

  return (
    <div className="flex flex-1 flex-col bg-[#111]">
      <div className="flex items-center justify-between px-4 py-3 text-white sm:px-8">
        <button type="button" onClick={onGrid} className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
          <LayoutGrid className="h-4 w-4" /> All photos
        </button>
        <Dialog.Title className="text-sm font-semibold">
          {index + 1} / {images.length}
        </Dialog.Title>
        <Dialog.Close asChild>
          <button type="button" aria-label="Close photos" className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
            <X className="h-5 w-5" />
          </button>
        </Dialog.Close>
      </div>
      <div className="relative flex flex-1 items-center gap-3 px-2 pb-6 sm:px-6">
        <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={cn(arrow, "hidden sm:grid")}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="relative h-full flex-1">
          <Image
            key={images[index]}
            src={images[index]}
            alt={`${name} — photo ${index + 1}`}
            fill
            sizes="100vw"
            className="object-contain"
          />
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Next photo" className={cn(arrow, "hidden sm:grid")}>
          <ChevronRight className="h-5 w-5" />
        </button>
        {/* Phones: arrows sit over the photo. */}
        <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={cn(arrow, "absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 sm:hidden")}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next photo" className={cn(arrow, "absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 sm:hidden")}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
