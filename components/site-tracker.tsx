"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

type Hit = "view" | "whatsapp_click" | "call_click" | "popup_shown" | "popup_closed";

/** Sends one hit to /api/track without slowing the page (beacon, falls back to fetch). */
export function track(t: Hit, extra: { r?: string; u?: string } = {}) {
  try {
    const body = JSON.stringify({ t, p: window.location.pathname, ...extra });
    if (!navigator.sendBeacon?.("/api/track/", new Blob([body], { type: "text/plain" }))) {
      void fetch("/api/track/", { method: "POST", body, keepalive: true });
    }
  } catch {
    /* never break the page over analytics */
  }
}

/**
 * Counts page views (one per route change) and presses on WhatsApp and call
 * links anywhere on the site. No cookies; see lib/analytics.ts.
 */
export function SiteTracker() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    // The referrer and campaign only mean something on the first page of a visit.
    const extra = first.current
      ? { r: document.referrer, u: new URLSearchParams(window.location.search).get("utm_source") ?? "" }
      : {};
    first.current = false;
    track("view", extra);
  }, [pathname]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href") ?? "";
      if (/^(https?:\/\/)?(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)|^whatsapp:/i.test(href)) track("whatsapp_click");
      else if (href.startsWith("tel:")) track("call_click");
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
