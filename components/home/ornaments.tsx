/**
 * Hand-painted Pichwai ornaments for the home page.
 *
 * Every motif comes from Nathdwara's own painting tradition: the kadamba tree
 * Shri Krishna played under, the mor pankh from his crown, the keri (paisley)
 * and creeper borders painted on the villa's walls, the birds of a Pichwai
 * sky and the lotus pond (kamal talai) at the foot of almost every painting.
 *
 * The paintings live in /public/images/illustrations as transparent WebPs.
 * All of them are decorative: empty alt text and aria-hidden.
 */
import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = { className?: string; priority?: boolean };

const DIR = "/images/illustrations";

function Ornament({
  src,
  width,
  height,
  sizes,
  className,
  priority,
}: Props & { src: string; width: number; height: number; sizes: string }) {
  return (
    <Image
      src={`${DIR}/${src}`}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      draggable={false}
      className={cn("pointer-events-none h-auto select-none", className)}
    />
  );
}

/** Creeper border with a keri medallion at its heart — the section divider. */
export function CreeperDivider({ className }: Props) {
  return <Ornament src="creeper-divider.webp" width={1928} height={142} sizes="300px" className={cn("w-full", className)} />;
}

/** A kadamba branch in bloom; it grows in from its left edge. */
export function KadambaBranch({ className, priority }: Props) {
  return (
    <Ornament
      src="kadamba-branch.webp"
      width={1963}
      height={889}
      sizes="(max-width: 640px) 200px, 360px"
      priority={priority}
      className={className}
    />
  );
}

/** Mor pankh — the peacock feather from Shri Krishna's crown. */
export function PeacockFeather({ className }: Props) {
  return <Ornament src="peacock-feather.webp" width={559} height={1924} sizes="96px" className={className} />;
}

/** A pair of Pichwai birds in flight. */
export function BirdPair({ className }: Props) {
  return <Ornament src="birds-pair.webp" width={1678} height={1140} sizes="(max-width: 640px) 120px, 240px" className={className} />;
}

/** Kamal talai — a lotus pond for the foot of the closing band. */
export function LotusPond({ className }: Props) {
  return <Ornament src="lotus-pond.webp" width={1997} height={230} sizes="100vw" className={cn("w-full", className)} />;
}

/**
 * Torn-paper edge. Place it at the top or bottom of a coloured band; its
 * fill should be the colour of the neighbouring section.
 */
export function DeckleEdge({ className, fill, flip = false }: { className?: string; fill: string; flip?: boolean }) {
  const pts = [0, 7, 3, 11, 5, 2, 9, 4, 12, 6, 1, 8, 10, 3, 7, 13, 5, 9, 2, 11, 6, 4, 10, 1, 8, 12, 3, 7, 5, 10, 2, 9, 6, 11, 4, 8, 1, 7, 12, 5, 9, 3, 10, 6, 2, 8, 11, 4, 7];
  const step = 1440 / (pts.length - 1);
  // Solid from the top down to a ragged line, traced right to left.
  const ragged = pts
    .map((p, i) => [i * step, 4 + p] as const)
    .reverse()
    .map(([x, y]) => `L${x.toFixed(1)} ${y}`)
    .join("");
  return (
    <svg
      viewBox="0 0 1440 20"
      preserveAspectRatio="none"
      className={cn("pointer-events-none block h-3 w-full sm:h-4", flip && "rotate-180", className)}
      aria-hidden="true"
      focusable="false"
    >
      <path d={`M0 0H1440${ragged}Z`} fill={fill} />
    </svg>
  );
}
