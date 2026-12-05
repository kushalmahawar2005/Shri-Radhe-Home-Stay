import { Moon, Sun, Sunrise } from "lucide-react";
import { PichwaiFrame } from "@/components/heritage";

type Darshan = { name: string; time: string; note: string; from: number; to: number };

/** The day the track covers, in hours: 5 AM to 8 PM. */
const START = 5;
const END = 20;
const pos = (h: number) => `${((h - START) / (END - START)) * 100}%`;

const TICKS = [
  { h: 6, label: "6 AM" },
  { h: 9, label: "9 AM" },
  { h: 12, label: "12 PM" },
  { h: 15, label: "3 PM" },
  { h: 18, label: "6 PM" },
];

/**
 * Shrinathji's day, drawn: one track from dawn to dusk where the temple is
 * closed (hatched) except for the eight short darshan windows (emerald),
 * then the eight darshans listed in order beneath it.
 */
export function DarshanDay({ darshans }: { darshans: Darshan[] }) {
  return (
    <PichwaiFrame innerClassName="px-5 pb-7 pt-7 sm:px-9 sm:pb-9 sm:pt-8">
      {/* sky: sunrise, noon and nightfall above the track */}
      <div className="relative h-7 text-gold-dark" aria-hidden="true">
        <Sunrise className="absolute top-0 h-5 w-5 -translate-x-1/2" style={{ left: pos(6) }} strokeWidth={1.6} />
        <Sun className="absolute top-0 h-5 w-5 -translate-x-1/2" style={{ left: pos(12) }} strokeWidth={1.6} />
        <Moon className="absolute top-0.5 h-4 w-4 -translate-x-1/2 text-emerald" style={{ left: pos(19.5) }} strokeWidth={1.6} />
      </div>

      {/* the track */}
      <div
        className="relative mt-2 h-12 overflow-hidden rounded-[12px] border border-ui-line bg-[repeating-linear-gradient(135deg,#F7F1E1_0_6px,#EADFC6_6px_8px)] sm:h-14"
        role="img"
        aria-label={`Temple open for darshan: ${darshans.map((d) => `${d.name} ${d.time.replace(/^Early morning, /, "")}`).join("; ")}. Closed in between.`}
      >
        {TICKS.map((t) => (
          <span key={t.h} className="absolute inset-y-0 w-px bg-ui-line" style={{ left: pos(t.h) }} aria-hidden="true" />
        ))}
        {darshans.map((d) => (
          <span
            key={d.name}
            title={`${d.name}: ${d.time}`}
            className="absolute inset-y-1.5 min-w-[5px] rounded-[5px] bg-emerald shadow-[inset_0_2px_0_rgba(224,199,126,0.7)]"
            style={{ left: pos(d.from), width: `calc(${pos(d.to)} - ${pos(d.from)})` }}
          />
        ))}
      </div>

      {/* hours */}
      <div className="relative mt-2 h-5 text-[12px] tabular-nums text-ui-muted" aria-hidden="true">
        {TICKS.map((t) => (
          <span key={t.h} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: pos(t.h) }}>
            {t.label}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ui-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-5 rounded-[3px] bg-emerald" aria-hidden="true" /> Darshan open
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-5 rounded-[3px] border border-ui-line bg-[repeating-linear-gradient(135deg,#F7F1E1_0_3px,#EADFC6_3px_5px)]" aria-hidden="true" />
          Temple closed
        </span>
      </div>

      {/* the eight darshans, in the order the day brings them */}
      <ol className="mt-7 grid grid-cols-2 gap-x-5 border-t border-gold/30 pt-2 sm:gap-x-8 lg:grid-cols-4">
        {darshans.map((d) => (
          <li key={d.name} className="border-b border-ui-hair py-4">
            <p className="font-serif text-[1.2rem] font-bold leading-tight text-emerald sm:text-[1.35rem]">{d.name}</p>
            <p className="mt-1 text-[13px] font-semibold leading-5 tabular-nums text-ink sm:text-sm">{d.time}</p>
            <p className="mt-0.5 text-[13px] leading-5 text-ui-muted sm:text-sm">{d.note}</p>
          </li>
        ))}
      </ol>
    </PichwaiFrame>
  );
}
