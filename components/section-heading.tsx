import { CreeperDivider } from "@/components/home/ornaments";
import { Reveal } from "@/components/home/motion";
import { cn } from "@/lib/utils";

/**
 * Shared section header for the inner pages, in the home page's voice: the
 * serif title at full strength, then the creeper border with its keri, which
 * grows outward as the heading arrives.
 *
 * `eyebrow` and `highlight` are still accepted so existing pages keep
 * compiling, but neither is drawn: the title carries its own weight, and a
 * single recoloured word read as decoration rather than meaning.
 */
export function SectionHeading({
  title,
  subtitle,
  align = "center",
  className,
  invert = false,
  as: Heading = "h2",
}: {
  eyebrow?: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  align?: "center" | "left";
  className?: string;
  invert?: boolean;
  /** Use `as="h1"` when this heading is the page's main title. */
  as?: "h1" | "h2";
}) {
  const left = align === "left";
  return (
    <div
      className={cn(
        "flex flex-col items-center text-center",
        left && "lg:items-start lg:text-left",
        className
      )}
    >
      <Reveal>
        <Heading
          className={cn(
            "max-w-3xl text-balance font-serif text-[1.9rem] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[2.5rem] lg:text-[2.75rem]",
            invert ? "text-cream-light" : "text-emerald"
          )}
        >
          {title}
        </Heading>
      </Reveal>
      <Reveal variant="draw" delay={160} duration={1100}>
        <CreeperDivider className={cn("mt-4 w-[14rem] sm:w-[17rem]", left && "lg:-ml-2", invert && "opacity-90")} />
      </Reveal>
      {subtitle ? (
        <Reveal delay={240}>
          <p
            className={cn(
              "mt-4 max-w-2xl text-pretty text-base font-medium leading-7 sm:text-[1.05rem]",
              invert ? "text-cream-light/90" : "text-ink/85"
            )}
          >
            {subtitle}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
