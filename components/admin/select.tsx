"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** Radix Select styled for the admin: a compact pill trigger and a white menu. */
export function Select({
  value,
  onValueChange,
  options,
  label,
  className,
  disabled,
}: {
  value: string;
  onValueChange: (v: string) => void;
  options: { value: string; label: string; dot?: string }[];
  label: string;
  className?: string;
  disabled?: boolean;
}) {
  const current = options.find((o) => o.value === value);
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectPrimitive.Trigger
        aria-label={label}
        className={cn(
          "inline-flex h-9 items-center justify-between gap-2 rounded-full border border-ink/12 bg-white pl-3 pr-2.5 text-sm font-medium text-ink outline-none transition-colors hover:border-ink/25 focus-visible:ring-2 focus-visible:ring-emerald/25 focus-visible:ring-offset-0 disabled:opacity-60",
          className
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {current?.dot ? <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: current.dot }} /> : null}
          <SelectPrimitive.Value />
        </span>
        <SelectPrimitive.Icon>
          <ChevronDown className="h-4 w-4 text-ink/50" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-[90] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-ink/10 bg-white p-1 shadow-[0_16px_40px_-16px_rgba(43,26,22,0.35)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <SelectPrimitive.Viewport>
            {options.map((o) => (
              <SelectPrimitive.Item
                key={o.value}
                value={o.value}
                className="relative flex cursor-pointer select-none items-center gap-2 rounded-lg py-2 pl-3 pr-8 text-sm text-ink outline-none focus-visible:ring-0 focus-visible:ring-offset-0 data-[highlighted]:bg-cream data-[state=checked]:font-semibold"
              >
                {o.dot ? <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: o.dot }} /> : null}
                <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2.5">
                  <Check className="h-4 w-4" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
