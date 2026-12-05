import {
  Bath,
  BedDouble,
  Car,
  CarTaxiFront,
  Coffee,
  ConciergeBell,
  Droplets,
  Fan,
  Flower2,
  GlassWater,
  Snowflake,
  Sun,
  Users,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * One line-icon set for every amenity and room feature on the site: a single
 * stroke weight in emerald, set in a cream medallion with a gold ring. Picked
 * by keyword so amenities typed in the admin panel still get the right icon.
 */
const RULES: [RegExp, LucideIcon][] = [
  [/air[\s-]?condition|^ac\b|\bac\s*&/i, Snowflake],
  [/non[\s-]?ac|cooler|\bfan\b/i, Fan],
  [/\bac\b/i, Snowflake],
  [/tea|coffee|milk/i, Coffee],
  [/wi-?fi|internet/i, Wifi],
  [/mineral|drinking/i, GlassWater],
  [/bath|geyser|shower|toilet/i, Bath],
  [/hot|cold|24|water/i, Droplets],
  [/bed|sleep/i, BedDouble],
  [/taxi|cab\b/i, CarTaxiFront],
  [/parking|\bcar\b/i, Car],
  [/terrace|balcony|roof/i, Sun],
  [/reception|front desk|concierge/i, ConciergeBell],
  [/guest|adult|child|family|kids/i, Users],
];

export function amenityIcon(label: string): LucideIcon {
  return RULES.find(([re]) => re.test(label))?.[1] ?? Flower2;
}

const SIZES = {
  sm: { box: "h-6 w-6", icon: "h-5 w-5" },
  md: { box: "h-7 w-7", icon: "h-6 w-6" },
  lg: { box: "h-10 w-10", icon: "h-8 w-8" },
} as const;

export function AmenityIcon({
  label,
  size = "md",
  tone = "light",
  className,
}: {
  label: string;
  size?: keyof typeof SIZES;
  /** `dark` for emerald backgrounds. */
  tone?: "light" | "dark";
  className?: string;
}) {
  const Icon = amenityIcon(label);
  const s = SIZES[size];
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center",
        tone === "dark" ? "text-gold-light" : "text-emerald",
        s.box,
        className
      )}
      aria-hidden="true"
    >
      <Icon className={s.icon} strokeWidth={1.8} />
    </span>
  );
}
