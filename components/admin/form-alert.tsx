"use client";

import { useEffect, useRef } from "react";
import { RefreshCw } from "lucide-react";

/**
 * A save problem, scrolled into view (Save is often far below it on a phone).
 * When the data was changed on another screen, it offers to reload the latest.
 */
export function FormAlert({ error, stale }: { error?: string; stale?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (error) ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error]);
  if (!error) return null;
  return (
    <div ref={ref} role="alert" className="flex flex-col gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
      <p>{error}</p>
      {stale ? (
        <button type="button" onClick={() => window.location.reload()} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-red-700 px-4 font-semibold text-white">
          <RefreshCw className="h-4 w-4" /> Reload latest
        </button>
      ) : null}
    </div>
  );
}
