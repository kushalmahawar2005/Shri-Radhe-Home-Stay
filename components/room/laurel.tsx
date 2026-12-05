import { cn } from "@/lib/utils";

/**
 * A laurel branch, drawn as leaves set along an arc. `side="right"` mirrors it,
 * so a pair can frame a rating or a "Guest favourite" label.
 */
export function Laurel({
  side = "left",
  className,
}: {
  side?: "left" | "right";
  className?: string;
}) {
  const cx = 30;
  const cy = 30;
  const r = 19;
  // From the bottom of the branch (100°) round the outside to the tip (250°).
  const steps = [100, 126, 152, 178, 204, 230];
  const leaves = steps.map((deg) => {
    const t = (deg * Math.PI) / 180;
    const x = cx + r * Math.cos(t);
    const y = cy + r * Math.sin(t);
    const nx = Math.cos(t);
    const ny = Math.sin(t);
    const along = deg - 180; // leaf follows the branch upwards
    return {
      outer: { x: x + nx * 4.2, y: y + ny * 4.2, rot: along - 28 },
      inner: { x: x - nx * 3.4, y: y - ny * 3.4, rot: along + 30 },
    };
  });
  const tip = (250 * Math.PI) / 180;

  return (
    <svg
      viewBox="0 0 40 56"
      aria-hidden="true"
      className={cn("shrink-0", side === "right" && "-scale-x-100", className)}
      fill="currentColor"
    >
      <path
        d={`M ${cx + r * Math.cos((96 * Math.PI) / 180)} ${cy + r * Math.sin((96 * Math.PI) / 180)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(tip)} ${cy + r * Math.sin(tip)}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {leaves.map((l, i) => (
        <g key={i}>
          <ellipse cx={l.outer.x} cy={l.outer.y} rx="2.6" ry="5.6" transform={`rotate(${l.outer.rot} ${l.outer.x} ${l.outer.y})`} />
          {i < leaves.length - 1 ? (
            <ellipse cx={l.inner.x} cy={l.inner.y} rx="1.9" ry="4" opacity="0.85" transform={`rotate(${l.inner.rot} ${l.inner.x} ${l.inner.y})`} />
          ) : null}
        </g>
      ))}
    </svg>
  );
}
