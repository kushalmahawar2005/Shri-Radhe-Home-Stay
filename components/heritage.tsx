import { cn } from "@/lib/utils";

/**
 * Shared heritage pieces for the inner pages, drawn from the villa's own
 * world: the Mewar arch the home page frames its paintings with, and small
 * line drawings of the villa, the temple and a diya. All are decorative.
 */

/**
 * Photo frame: a softly rounded rectangle, with the gold ring 7px outside it
 * at a matching radius so the two curves stay concentric.
 */
const ARCH = "14px";
const ARCH_RING = "21px";

/** A photograph in a rounded frame, with a gold hairline ring around it. */
export function ArchFrame({
  children,
  className,
  ringClassName,
}: {
  children: React.ReactNode;
  className?: string;
  ringClassName?: string;
}) {
  return (
    <div className={cn("relative p-[7px]", className)}>
      <div
        className={cn("pointer-events-none absolute inset-0 border border-gold/50 transition-[inset,border-color] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]", ringClassName)}
        style={{ borderRadius: ARCH_RING }}
        aria-hidden="true"
      />
      <div className="relative overflow-hidden bg-ui-soft" style={{ borderRadius: ARCH }}>
        {children}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
 *  Line drawings
 * ──────────────────────────────────────────────────────────────────────── */

/** The villa: two storeys, a jharokha balcony and chhatri domes on the parapet. */
export function VillaGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
      {/* chhatris */}
      <path d="M14 22c0-4 3-7 6-7s6 3 6 7M46 22c0-4 3-7 6-7s6 3 6 7" />
      <path d="M20 15v-3M52 15v-3" />
      {/* parapet + body */}
      <path d="M8 22h56M10 22v42h52V22" />
      <path d="M8 40h56" opacity=".7" />
      {/* jharokha */}
      <path d="M28 40v-9c0-5 3.6-8 8-8s8 3 8 8v9" />
      <path d="M26 40h20M30 44v-4M42 44v-4" />
      {/* windows */}
      <path d="M15 34v-4c0-2 1.6-3.5 3.5-3.5S22 28 22 30v4zM50 34v-4c0-2 1.6-3.5 3.5-3.5S57 28 57 30v4z" />
      {/* doorway */}
      <path d="M30 64V54c0-3.6 2.7-6 6-6s6 2.4 6 6v10" />
      <path d="M15 58v-6M57 58v-6" />
      <path d="M4 64h64" />
    </svg>
  );
}

/** Shrinathji's haveli: a shikhara with its kalash and the dhwaja flag. */
export function TempleGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
      {/* dhwaja */}
      <path d="M36 14V3" />
      <path d="M36 3l12 3.5L36 10" fill="currentColor" fillOpacity=".9" />
      {/* kalash */}
      <path d="M33 17.5c0-2 1.4-3.5 3-3.5s3 1.5 3 3.5-1.4 2.5-3 2.5-3-.5-3-2.5z" />
      {/* shikhara */}
      <path d="M22 44c0-12 7-19 14-24 7 5 14 12 14 24" />
      <path d="M27 44c0-9 4-14 9-18M45 44c0-9-4-14-9-18" opacity=".6" />
      {/* mandapa */}
      <path d="M12 44h48M14 44v20M58 44v20" />
      <path d="M28 64V55c0-4.4 3.6-7 8-7s8 2.6 8 7v9" />
      <path d="M18 54v-4M54 54v-4" />
      <path d="M4 64h64" />
    </svg>
  );
}

/** A clay diya with its flame: the lamp lit for every guest who arrives. */
export function DiyaGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true" focusable="false">
      {/* glow */}
      <ellipse cx="48" cy="24" rx="16" ry="18" fill="#E0C77E" opacity=".28" />
      {/* flame */}
      <path d="M48 6c5 7 8 11.5 8 16.5 0 4.6-3.6 8-8 8s-8-3.4-8-8C40 17.5 43 13 48 6z" fill="#E0C77E" />
      <path d="M48 15c2.6 3.6 4 6 4 8.6 0 2.4-1.8 4.2-4 4.2s-4-1.8-4-4.2c0-2.6 1.4-5 4-8.6z" fill="#C7A24A" />
      {/* wick */}
      <path d="M48 30.5v4" stroke="#5B3A1F" strokeWidth="1.6" strokeLinecap="round" />
      {/* bowl */}
      <path d="M10 36c4 0 8.5-1.5 14-1.5h48c5.5 0 10 1.5 14 1.5-3 12-18.5 20-38 20S13 48 10 36z" fill="#A8842F" stroke="#5B3A1F" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M86 36c-4.5-2-8.5-6-9.5-10 4 1 8.5 4.6 9.5 10z" fill="#A8842F" stroke="#5B3A1F" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M22 44c8 4.4 18 6 26 6s18-1.6 26-6" stroke="#E0C77E" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="0 5" />
    </svg>
  );
}

/** One frame with a double gold rule, like the border of a Pichwai painting. */
export function PichwaiFrame({ children, className, innerClassName }: { children: React.ReactNode; className?: string; innerClassName?: string }) {
  return (
    <div className={cn("relative rounded-[22px] border border-gold/50 bg-cream-light p-[7px] shadow-card", className)}>
      <div className={cn("heritage-wash rounded-[16px] border border-gold/30", innerClassName)}>{children}</div>
    </div>
  );
}

/**
 * A closing invitation for the inner pages: an emerald band with the jaali
 * wash and gold hairline frame, the temple drawn at its left, the next step
 * at its right. Buttons are passed in so each page keeps its own actions.
 */
export function InvitationBand({
  title,
  text,
  actions,
  className,
}: {
  title: string;
  text: string;
  actions: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative isolate overflow-hidden rounded-[22px] bg-emerald text-cream-light shadow-card", className)}>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[url('/images/heritage-jaali.svg')] bg-[length:200px_200px] opacity-90" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_12%_0%,rgba(224,199,126,0.22),transparent_55%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-[7px] rounded-[16px] border border-gold-light/30" aria-hidden="true" />
      <div className="grid items-center gap-6 px-7 py-9 text-center sm:px-10 md:grid-cols-[auto_1fr_auto] md:gap-8 md:py-10 md:text-left">
        <span className="mx-auto grid h-16 w-16 place-items-center text-gold-light md:mx-0">
          <TempleGlyph className="h-14 w-14" />
        </span>
        <div>
          <h2 className="font-serif text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.01em] sm:text-[2.1rem]">{title}</h2>
          <p className="mx-auto mt-2 max-w-[52ch] text-[15px] leading-6 text-cream/80 md:mx-0">{text}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 md:justify-end">{actions}</div>
      </div>
    </div>
  );
}

type Stop = { place: string; distance: string; time: string };

/** "900 m", "1.2 km", "~65 km" → kilometres, for ordering stops by distance. */
function toKm(d: string) {
  const n = parseFloat(d.replace(/[^\d.]/g, "")) || Infinity;
  return /\bm\b/.test(d) && !/km/.test(d) ? n / 1000 : n;
}

/**
 * A road drawn down the page from the villa, with every place on it in order
 * of distance: the walkable ones marked with footsteps, the rest by road.
 */
export function RouteLadder({ origin, stops }: { origin: string; stops: Stop[] }) {
  const ordered = [...stops].sort((a, b) => toKm(a.distance) - toKm(b.distance));
  return (
    <ol className="relative">
      <span className="absolute bottom-6 left-[19px] top-6 border-l-2 border-dotted border-gold/60" aria-hidden="true" />
      <li className="relative flex items-center gap-4 pb-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center bg-cream-light text-emerald">
          <VillaGlyph className="h-8 w-8" />
        </span>
        <span>
          <span className="block font-serif text-[1.3rem] font-bold leading-tight text-emerald">{origin}</span>
          <span className="text-sm text-ui-muted">Every distance starts here</span>
        </span>
      </li>
      {ordered.map((s) => {
        const walk = /walk/i.test(s.time);
        const temple = /shrinathji/i.test(s.place);
        return (
          <li key={s.place} className="relative flex items-center gap-4">
            <span className="grid w-10 shrink-0 place-items-center">
              {temple ? (
                <span className="grid h-10 w-10 place-items-center bg-cream-light text-emerald">
                  <TempleGlyph className="h-8 w-8" />
                </span>
              ) : (
                <span className={cn("h-3.5 w-3.5 rounded-full border-2 ring-4 ring-cream-light", walk ? "border-emerald bg-gold-light" : "border-gold bg-cream")} />
              )}
            </span>
            <span className="grid min-w-0 flex-1 grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-ui-hair py-4">
              <span className={cn("leading-snug", temple ? "font-serif text-[1.2rem] font-bold text-ink" : "text-[15px] text-ink")}>{s.place}</span>
              <span className="text-right text-sm tabular-nums">
                <span className="block font-semibold text-ink">{s.distance}</span>
                <span className={walk ? "font-medium text-emerald" : "text-ui-muted"}>{s.time}</span>
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
