"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type ViewerPhoto = { src: string; alt: string };

/**
 * Full-screen photo viewer: one photo at a time, arrows or ← → to move,
 * Escape or a click outside to close. Render it with `open` false to keep
 * it mounted for the exit fade.
 */
export function PhotoViewer({
  open,
  title,
  photos,
  start = 0,
  onClose,
}: {
  open: boolean;
  title: string;
  photos: ViewerPhoto[];
  start?: number;
  onClose: () => void;
}) {
  const [i, setI] = useState(start);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (open) setI(start);
  }, [open, start]);

  const n = photos.length;
  const step = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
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
  }, [open, onClose, step]);

  const photo = photos[i];
  const arrow =
    "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-cream-light transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";

  if (!mounted) return null;

  // Portal to <body> so a transformed/sticky ancestor can't trap the viewer
  // under the site header (which hid the close button on mobile).
  return createPortal(
    <AnimatePresence>
      {open && photo ? (
        <motion.div
          key="viewer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photos`}
          className="fixed inset-0 z-[70] flex flex-col bg-[#120a08]"
          onClick={onClose}
        >
          <div className="flex items-center justify-between px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-cream-light" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm">
              <span className="font-serif text-lg font-semibold">{title}</span>
              <span className="ml-3 tabular-nums text-cream-light/60">
                {i + 1} / {n}
              </span>
            </p>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6 sm:px-20">
            <div className="relative h-full w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <Image key={photo.src} src={photo.src} alt={photo.alt} fill priority quality={82} sizes="(max-width: 1024px) 100vw, 1024px" className="object-contain" />
            </div>
            {n > 1 ? (
              <>
                <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }} className={`${arrow} left-3 sm:left-6`}>
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }} className={`${arrow} right-3 sm:right-6`}>
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
