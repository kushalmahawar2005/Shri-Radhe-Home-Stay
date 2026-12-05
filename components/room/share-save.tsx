"use client";

import { useState } from "react";
import { Check, Share } from "lucide-react";
import { cn } from "@/lib/utils";

/** "Share" uses the phone's share sheet, or copies the link. */
export function ShareSave({
  slug,
  title,
  iconOnly = false,
}: {
  slug: string;
  title: string;
  /** Phones: round icon buttons without the words. */
  iconOnly?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* closed the share sheet */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  }

  const btn = iconOnly
    ? "grid h-10 w-10 place-items-center rounded-full text-ui transition hover:bg-ui-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui"
    : "flex items-center gap-2 rounded-[8px] px-2.5 py-2 text-sm font-semibold text-ui transition hover:bg-ui-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui";
  const icon = iconOnly ? "h-5 w-5" : "h-4 w-4";

  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" onClick={share} className={btn} aria-label={iconOnly ? (copied ? "Link copied" : "Share") : undefined}>
        {copied ? <Check className={cn(icon, "text-ink")} /> : <Share className={icon} />}
        {iconOnly ? null : <span className="underline underline-offset-2">{copied ? "Link copied" : "Share"}</span>}
      </button>
    </div>
  );
}
