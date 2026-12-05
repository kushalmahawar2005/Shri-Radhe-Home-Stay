import Image from "next/image";

export type HeroArtImage = {
  src: string;
  width: number;
  height: number;
  /** Size and position classes (absolute, against the screen's edges). */
  className: string;
  /** Rendered width, for picking the right image size. */
  sizes?: string;
};

/**
 * Pichwai artwork against the left and right screen edges of a section (beside
 * a page heading, or in its bottom corners). Purely decorative, so it is
 * hidden from screen readers and never catches clicks. Shown only on large
 * screens by default; pass `className` to choose where it shows.
 *
 * Art that runs past the header is drawn under anything positioned after it
 * (such as the room cards), so it can hang behind them.
 */
export function HeroArt({
  left,
  right,
  className = "hidden lg:block",
}: {
  left: HeroArtImage;
  right: HeroArtImage;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {[left, right].map((art) => (
        <Image
          key={art.src}
          src={art.src}
          alt=""
          width={art.width}
          height={art.height}
          sizes={art.sizes ?? "(min-width: 1280px) 260px, 200px"}
          className={`absolute select-none ${art.className}`}
        />
      ))}
    </div>
  );
}
