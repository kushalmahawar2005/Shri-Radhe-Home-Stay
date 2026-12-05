"use client";

import { useEffect, useState } from "react";
import { Check, Heart, Share } from "lucide-react";
import { cn } from "@/lib/utils";

const KEY = "saved-rooms";

function readSaved(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** "Share" uses the phone's share sheet (or copies the link); "Save" remembers the room on this device. */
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
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => setSaved(readSaved().includes(slug)), [slug]);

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

  function toggleSave() {
    const list = readSaved();
    const next = list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
    setSaved(next.includes(slug));
  }

  const btn = iconOnly
    ? "grid h-10 w-10 place-items-center rounded-full text-ui transition hover:bg-ui-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui"
    : "flex items-center gap-2 rounded-[8px] px-2.5 py-2 text-sm font-semibold text-ui transition hover:bg-ui-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui";
  const icon = iconOnly ? "h-5 w-5" : "h-4 w-4";

  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" onClick={share} className={btn} aria-label={iconOnly ? (copied ? "Link copied" : "Share") : undefined}>
        {copied ? <Check className={cn(icon, "text-emerald")} /> : <Share className={icon} />}
        {iconOnly ? null : <span className="underline underline-offset-2">{copied ? "Link copied" : "Share"}</span>}
      </button>
      <button
        type="button"
        onClick={toggleSave}
        aria-pressed={saved}
        className={btn}
        aria-label={iconOnly ? (saved ? "Saved" : "Save") : undefined}
      >
        <Heart className={cn(icon, "transition", saved && "fill-[#E31C5F] text-[#E31C5F]")} />
        {iconOnly ? null : <span className="underline underline-offset-2">{saved ? "Saved" : "Save"}</span>}
      </button>
    </div>
  );
}
