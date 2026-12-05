"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** How long the panel may sit in the background before it reloads its data. */
const AWAY_MS = 10_000;

/**
 * Keeps an open admin panel current. When the tab or the installed admin app
 * comes back after being in the background (or is restored from the
 * browser's back/forward cache), it re-reads its data from the server, so a
 * change made on another phone or computer shows up without a manual reload.
 * Text being typed into a form is kept.
 */
export function LiveRefresh() {
  const router = useRouter();

  useEffect(() => {
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt > AWAY_MS) {
        hiddenAt = 0;
        router.refresh();
      }
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) router.refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [router]);

  return null;
}
