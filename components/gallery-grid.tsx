"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { galleryImages as defaultGalleryImages, type GalleryImage } from "@/lib/site-config";
import { CreeperDivider } from "@/components/home/ornaments";
import { BLUR_DATA_URL } from "@/lib/utils";

/** "Radhika Rajkunj" → "radhika-rajkunj", for section anchors. */
const anchor = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function GalleryGrid({
  images: allImages = defaultGalleryImages,
}: {
  images?: GalleryImage[];
}) {
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null);

  // One section per group, in the order the photos arrive: the server sends
  // rooms in room order (with their current names), then any other group.
  const groups: { name: string; images: GalleryImage[] }[] = [];
  for (const img of allImages) {
    const group = groups.find((g) => g.name === img.category);
    if (group) group.images.push(img);
    else groups.push({ name: img.category, images: [img] });
  }

  // The first row on the page loads eagerly; everything below waits for scroll.
  let shown = 0;

  return (
    <div className="min-w-0">
      {groups.map((group, g) => (
        <section
          key={group.name}
          id={anchor(group.name)}
          aria-labelledby={`gallery-${anchor(group.name)}`}
          className={g === 0 ? "scroll-mt-28" : "mt-9 scroll-mt-28 sm:mt-10"}
        >
          {/* Room name, with the creeper border drawn just under it as its underline. */}
          <div className="text-center">
            <div className="inline-flex flex-col items-center">
              <h2
                id={`gallery-${anchor(group.name)}`}
                className="font-serif text-[2.25rem] font-semibold leading-tight tracking-[-0.01em] text-emerald sm:text-[2.75rem] lg:text-[3.1rem]"
              >
                {group.name}
              </h2>
              <CreeperDivider className="mt-0.5 w-0 min-w-full" />
            </div>
            <p className="mt-1 text-sm font-medium text-ink/70">
              {group.images.length} photo{group.images.length === 1 ? "" : "s"}
            </p>
          </div>

          {/* Uniform tiles: every slot has a fixed shape, so nothing jumps or
              shows as an empty block while photos load. */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {group.images.map((img) => {
              const eager = shown++ < 4;
              return (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => setLightbox(img)}
                  aria-label={`Open photo: ${img.alt}`}
                  className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[0.75rem] border border-gold/30 bg-cream-alt shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 sm:rounded-2xl"
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    priority={eager}
                    loading={eager ? undefined : "lazy"}
                    quality={70}
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover object-[center_65%] transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-dark/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {/* lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/80 p-4 backdrop-blur"
            onClick={() => setLightbox(null)}
          >
            <button
              type="button"
              aria-label="Close"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-cream-light text-emerald shadow-card"
              onClick={() => setLightbox(null)}
            >
              <X className="h-5 w-5" />
            </button>
            <motion.figure
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-gold/40"
            >
              <Image
                src={lightbox.src}
                alt={lightbox.alt}
                width={1280}
                height={960}
                quality={80}
                sizes="(max-width: 1024px) 100vw, 900px"
                className="h-auto max-h-[85vh] w-full object-contain"
              />
              <figcaption className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/80 to-transparent p-4 text-center text-sm text-cream-light">
                {lightbox.alt}
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
