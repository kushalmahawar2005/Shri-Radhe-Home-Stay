import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** White card with an optional title row; the basic block of the admin pages. */
export function Panel({
  title,
  description,
  action,
  className,
  children,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("rounded-2xl border border-ink/[0.08] bg-white p-4 sm:p-5", className)}>
      {title ? (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-sans text-[15px] font-semibold text-ink">{title}</h2>
            {description ? <p className="mt-0.5 text-[13px] text-ink/60">{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** Percent change from `before` to `now`, shown as a small up/down chip. */
export function Delta({ now, before, className }: { now: number; before: number; className?: string }) {
  if (!before && !now) return null;
  const pct = before ? Math.round(((now - before) / before) * 100) : 100;
  const up = pct >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
        up ? "bg-[#EEF6EF] text-[#2E7D4F]" : "bg-[#FBEDEC] text-[#A23B32]",
        className
      )}
      title="Compared with the 7 days before"
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {Math.abs(pct)}%
    </span>
  );
}

/** One number with a label, an icon and an optional change chip. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  delta,
  highlight,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon: LucideIcon;
  href?: string;
  delta?: React.ReactNode;
  highlight?: boolean;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-ink/65">{label}</p>
        <Icon className="h-4 w-4 shrink-0 text-ink/45" aria-hidden="true" />
      </div>
      <div className="mt-2 flex items-end gap-2">
        <p className="text-[1.75rem] font-semibold leading-none tracking-tight text-ink tabular-nums">{value}</p>
        {delta}
      </div>
      {hint ? <p className="mt-1.5 truncate text-xs text-ink/55">{hint}</p> : null}
    </>
  );
  const cls = cn(
    "block rounded-2xl border bg-white p-4 transition-colors",
    highlight ? "border-emerald/40 ring-1 ring-emerald/15" : "border-ink/[0.08]",
    href && "hover:border-ink/20"
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** Horizontal bars for a ranked list (pages, sources, cities). */
export function BarList({
  items,
  empty = "No data yet.",
  format = (n: number) => n.toLocaleString("en-IN"),
}: {
  items: { label: string; value: number; sub?: string }[];
  empty?: string;
  format?: (n: number) => string;
}) {
  if (!items.length) return <p className="rounded-xl bg-cream/60 px-3 py-4 text-sm text-ink/60">{empty}</p>;
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="space-y-1.5">
      {items.map((i) => (
        <li key={i.label} className="relative flex items-center justify-between gap-3 overflow-hidden rounded-lg px-2.5 py-2 text-sm">
          <span className="absolute inset-y-0 left-0 rounded-lg bg-emerald/[0.08]" style={{ width: `${(i.value / max) * 100}%` }} aria-hidden="true" />
          <span className="relative min-w-0 truncate text-ink/85">
            {i.label}
            {i.sub ? <span className="ml-1.5 text-xs text-ink/50">{i.sub}</span> : null}
          </span>
          <span className="relative shrink-0 font-semibold tabular-nums text-ink">{format(i.value)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Page title row used across the admin. */
export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1 text-sm text-ink/70">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export const SOURCE_LABEL: Record<string, string> = {
  google: "Google",
  instagram: "Instagram",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  youtube: "YouTube",
  bing: "Bing",
  ai: "AI search (ChatGPT etc.)",
  other: "Other websites",
  direct: "Direct / typed link",
};

export const PAGE_LABEL = (path: string) =>
  ({
    "/": "Home",
    "/rooms": "All rooms",
    "/rooms/": "All rooms",
    "/gallery": "Photos",
    "/gallery/": "Photos",
    "/booking": "Booking",
    "/booking/": "Booking",
    "/contact": "Contact",
    "/contact/": "Contact",
    "/about": "About",
    "/about/": "About",
    "/attractions": "Nearby places",
    "/attractions/": "Nearby places",
  })[path] ??
  (path.startsWith("/rooms/")
    ? `Room: ${path.split("/")[2]?.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`
    : path);
