import { cn } from "@/lib/utils";

/**
 * Small hand-drawn style illustrations for room features and amenities,
 * coloured in the site palette (emerald, gold, cream) with a warm brown line.
 * Picked by keyword so features typed in the admin panel still get one.
 */

const LINE = "#5B3A1F";
const EMERALD = "#6E1F22";
const EMERALD_LIGHT = "#8A2B2E";
const GOLD = "#D9A043";
const GOLD_LIGHT = "#F0C978";
const CREAM = "#FFFCF7";
const SAFFRON = "#E08A3C";
const WATER = "#6FA8B5";
const WATER_LIGHT = "#BFDDE3";

type Kind = "tap" | "ac" | "fan" | "bath" | "tea" | "wifi" | "water" | "bed" | "guests" | "parking" | "sun" | "lotus";

const RULES: [RegExp, Kind][] = [
  [/non[\s-]?ac|cooler|fan/i, "fan"],
  [/air[\s-]?condition|\bac\b/i, "ac"],
  [/tea|coffee|milk/i, "tea"],
  [/wi-?fi|internet/i, "wifi"],
  [/mineral|drinking/i, "water"],
  [/hot|cold|24|water/i, "tap"],
  [/bath|geyser|shower|toilet/i, "bath"],
  [/bed|sleep/i, "bed"],
  [/guest|adult|child|family|kids/i, "guests"],
  [/parking|car\b|taxi|cab/i, "parking"],
  [/terrace|balcony|roof/i, "sun"],
];

export function illustrationKind(label: string): Kind {
  return RULES.find(([re]) => re.test(label))?.[1] ?? "lotus";
}

const common = {
  stroke: LINE,
  strokeWidth: 1.6,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

function Art({ kind }: { kind: Kind }) {
  switch (kind) {
    case "tea":
      return (
        <g {...common}>
          <path d="M17 12c-2-2 0-4-1-6M23 12c-2-2 0-4-1-6M29 12c-2-2 0-4-1-6" fill="none" stroke={SAFFRON} />
          <ellipse cx="24" cy="38.5" rx="15" ry="3.5" fill={GOLD_LIGHT} />
          <path d="M11 17h26l-2.5 16a5 5 0 0 1-5 4.2H18.5a5 5 0 0 1-5-4.2Z" fill={EMERALD} />
          <path d="M11 17h26" stroke={GOLD} strokeWidth="2.4" />
          <path d="M36.5 20.5h2.5a4 4 0 0 1 0 8h-3.6" fill="none" />
          <path d="M19 26c1.6-2.6 4.4-2.6 5 0 .6-2.6 3.4-2.6 5 0-1.6 3-3.4 4-5 5-1.6-1-3.4-2-5-5Z" fill={GOLD_LIGHT} strokeWidth="1.1" />
        </g>
      );
    case "bath":
      return (
        <g {...common}>
          <rect x="8" y="7" width="13" height="21" rx="6.5" fill={GOLD} />
          <path d="M11 12h7" stroke={CREAM} />
          <circle cx="14.5" cy="21" r="2.4" fill={SAFFRON} strokeWidth="1.2" />
          <path d="M14.5 28v4h8V14h8" fill="none" />
          <path d="M28 14h10l-2 5H30Z" fill={EMERALD_LIGHT} />
          <path d="M31 23l-1 3M35 23l.2 3.5M33 28l-.6 3M37 27.5l.6 3M29.5 30l-.8 3M34.5 33l-.3 3" stroke={WATER} strokeWidth="2" />
          <ellipse cx="25" cy="40" rx="15" ry="2.6" fill={WATER_LIGHT} />
        </g>
      );
    case "wifi":
      return (
        <g {...common} fill="none">
          <path d="M7 19a24 24 0 0 1 34 0" stroke={EMERALD} strokeWidth="3.2" />
          <path d="M12.5 25a16 16 0 0 1 23 0" stroke={GOLD} strokeWidth="3.2" />
          <path d="M18 31a8 8 0 0 1 12 0" stroke={EMERALD_LIGHT} strokeWidth="3.2" />
          <path d="M24 34c-2 2-2.2 4.4 0 7 2.2-2.6 2-5 0-7Z" fill={SAFFRON} strokeWidth="1.2" />
        </g>
      );
    case "water":
      return (
        <g {...common}>
          <rect x="19" y="5" width="10" height="5" rx="1.5" fill={EMERALD} />
          <path d="M20 10h8v3.5c4 1.6 6 4.4 6 8.5v17a3.5 3.5 0 0 1-3.5 3.5h-13A3.5 3.5 0 0 1 14 39V22c0-4.1 2-6.9 6-8.5Z" fill={CREAM} />
          <path d="M14.8 25h18.4v14a3 3 0 0 1-3 3H17.8a3 3 0 0 1-3-3Z" fill={WATER} stroke="none" />
          <path d="M14 22c0-4.1 2-6.9 6-8.5V10h8v3.5c4 1.6 6 4.4 6 8.5v17a3.5 3.5 0 0 1-3.5 3.5h-13A3.5 3.5 0 0 1 14 39Z" fill="none" />
          <rect x="17.5" y="27" width="13" height="9" rx="1.5" fill={GOLD_LIGHT} strokeWidth="1.2" />
          <path d="M24 34.5c-1.6-1-2.6-2.4-2.2-4 1 .3 1.8 1 2.2 2 .4-1 1.2-1.7 2.2-2 .4 1.6-.6 3-2.2 4Z" fill={SAFFRON} strokeWidth="0.9" />
          <path d="M17.5 17.5c.8-1.2 1.8-2 3-2.4" stroke={CREAM} strokeWidth="1.4" />
        </g>
      );
    case "tap":
      return (
        <g {...common}>
          <path d="M6 14h7v8H6Z" fill={GOLD} />
          <path d="M13 15h13a8 8 0 0 1 8 8v3h-7v-2a2 2 0 0 0-2-2H13Z" fill={GOLD_LIGHT} />
          <path d="M17 10h6M20 10v5" strokeWidth="2.2" />
          <path d="M30.5 30c-2.6 3.6-3.6 6-3.6 7.6a3.6 3.6 0 0 0 7.2 0c0-1.6-1-4-3.6-7.6Z" fill={WATER} />
          <circle cx="13" cy="37" r="3.4" fill={SAFFRON} strokeWidth="1.2" />
          <circle cx="40" cy="37" r="3.4" fill={WATER_LIGHT} strokeWidth="1.2" />
        </g>
      );
    case "ac":
      return (
        <g {...common}>
          <rect x="5" y="9" width="38" height="15" rx="4" fill={CREAM} />
          <path d="M9 19h30" stroke={GOLD} />
          <circle cx="37.5" cy="13.5" r="1.4" fill={EMERALD} stroke="none" />
          <path d="M14 29v11M9.2 31.8l9.6 5.4M18.8 31.8l-9.6 5.4" stroke={WATER} strokeWidth="2" />
          <path d="M26 30c2 1.4 2 3.4 0 4.8s-2 3.4 0 4.8M32 30c2 1.4 2 3.4 0 4.8s-2 3.4 0 4.8M38 30c2 1.4 2 3.4 0 4.8s-2 3.4 0 4.8" fill="none" stroke={EMERALD_LIGHT} />
        </g>
      );
    case "fan":
      return (
        <g {...common}>
          <path d="M22 26 16 42h16l-6-16" fill={EMERALD} />
          <path d="M14 42h20" strokeWidth="2.4" />
          <path d="M24 21c-4-7-1-14 4-14 4 0 4 7-4 14Z" fill={GOLD} />
          <path d="M24 21c7 3 9 10 5 13-3 2.4-7-3-5-13Z" fill={GOLD_LIGHT} />
          <path d="M24 21c-7-1-12 4-10 8.5 1.6 3.6 8 1.5 10-8.5Z" fill={GOLD} />
          <circle cx="24" cy="21" r="3" fill={SAFFRON} />
          <path d="M37 11c2 0 3-1.5 4-3M38.5 16c2.2.4 3.6-.4 4.8-2" fill="none" stroke={WATER} />
        </g>
      );
    case "bed":
      return (
        <g {...common}>
          <path d="M7 14a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v6H7Z" fill={GOLD} />
          <rect x="10" y="16" width="10" height="6" rx="3" fill={CREAM} />
          <path d="M7 22h34a2 2 0 0 1 2 2v8H5v-8a2 2 0 0 1 2-2Z" fill={EMERALD} />
          <path d="M20 22c4 3 10 3 23 1" fill="none" stroke={GOLD_LIGHT} />
          <path d="M5 32h38M7 32v6M41 32v6" strokeWidth="2.2" />
          <path d="M30 27.5c-1.4-.8-2.2-2-1.9-3.4.9.2 1.5.9 1.9 1.7.4-.8 1-1.5 1.9-1.7.3 1.4-.5 2.6-1.9 3.4Z" fill={GOLD_LIGHT} strokeWidth="0.9" />
        </g>
      );
    case "guests":
      return (
        <g {...common}>
          <circle cx="17" cy="14" r="5.5" fill={GOLD_LIGHT} />
          <path d="M7 40v-6a10 10 0 0 1 20 0v6Z" fill={EMERALD} />
          <circle cx="32" cy="18" r="4.5" fill={GOLD_LIGHT} />
          <path d="M24 40v-4.5a8 8 0 0 1 16 0V40Z" fill={SAFFRON} />
          <path d="M5 40h38" strokeWidth="2.2" />
        </g>
      );
    case "parking":
      return (
        <g {...common}>
          <path d="M9 27l3.5-8a4 4 0 0 1 3.7-2.5h15.6a4 4 0 0 1 3.7 2.5l3.5 8" fill={GOLD_LIGHT} />
          <rect x="6" y="26" width="36" height="9" rx="3" fill={EMERALD} />
          <circle cx="14" cy="36" r="3.5" fill={CREAM} />
          <circle cx="34" cy="36" r="3.5" fill={CREAM} />
          <path d="M9 30.5h3M36 30.5h3" stroke={SAFFRON} strokeWidth="2" />
        </g>
      );
    case "sun":
      return (
        <g {...common}>
          <circle cx="24" cy="22" r="8" fill={GOLD} />
          <path d="M24 6v4M24 34v4M8 22h4M36 22h4M12.7 10.7l2.8 2.8M32.5 30.5l2.8 2.8M35.3 10.7l-2.8 2.8M15.5 30.5l-2.8 2.8" stroke={SAFFRON} strokeWidth="2" />
          <path d="M6 42c6-3 12-3 18 0s12 3 18 0" fill="none" stroke={EMERALD_LIGHT} strokeWidth="2" />
        </g>
      );
    default:
      return (
        <g {...common}>
          <path d="M24 38c-4-6-4-14 0-22 4 8 4 16 0 22Z" fill={GOLD} />
          <path d="M24 38c-8-1-13-7-13-15 6 1 11 6 13 15Z" fill={GOLD_LIGHT} />
          <path d="M24 38c8-1 13-7 13-15-6 1-11 6-13 15Z" fill={GOLD_LIGHT} />
          <path d="M24 38c-7 2-13 0-17-5 5-2 11-.5 17 5ZM24 38c7 2 13 0 17-5-5-2-11-.5-17 5Z" fill={EMERALD_LIGHT} />
        </g>
      );
  }
}

export function FeatureIllustration({ label, className }: { label: string; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
      <Art kind={illustrationKind(label)} />
    </svg>
  );
}
