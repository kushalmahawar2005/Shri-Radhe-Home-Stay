"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

/** Radix Tabs with the admin's segmented-pill look. */
export function Tabs({
  tabs,
  defaultValue,
  className,
}: {
  tabs: { value: string; label: string; count?: number; content: React.ReactNode }[];
  defaultValue?: string;
  className?: string;
}) {
  return (
    <TabsPrimitive.Root defaultValue={defaultValue ?? tabs[0]?.value} className={className}>
      <TabsPrimitive.List className="inline-flex rounded-full bg-cream p-1" aria-label="Sections">
        {tabs.map((t) => (
          <TabsPrimitive.Trigger
            key={t.value}
            value={t.value}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-ink/65 outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-emerald/25 data-[state=active]:bg-white data-[state=active]:text-ink data-[state=active]:shadow-sm"
          >
            {t.label}
            {t.count !== undefined ? (
              <span className={cn("rounded-full px-1.5 text-[11px] font-semibold tabular-nums", t.count ? "bg-emerald text-cream-light" : "bg-ink/10 text-ink/60")}>
                {t.count}
              </span>
            ) : null}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {tabs.map((t) => (
        <TabsPrimitive.Content key={t.value} value={t.value} className="mt-3 outline-none">
          {t.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}
