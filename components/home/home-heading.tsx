import { cn } from "@/lib/utils";
import { CreeperDivider } from "@/components/home/ornaments";
import { Reveal } from "@/components/home/motion";

/**
 * Section heading for the home page: an optional Devanagari greeting set as
 * part of the heading itself, the title, then the creeper border, which
 * grows outward from its keri as the heading arrives.
 */
export function HomeHeading({
  id,
  hindi,
  title,
  subtitle,
  align = "center",
  tone = "light",
  className,
  titleClassName,
  hindiClassName,
  divider = true,
  dividerOnTop = false,
  as: Tag = "h2",
}: {
  id?: string;
  hindi?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  align?: "center" | "left";
  tone?: "light" | "dark";
  className?: string;
  /** Extra classes for the h2 itself, e.g. a larger size. */
  titleClassName?: string;
  /** Extra classes for the Devanagari line above the title. */
  hindiClassName?: string;
  /** Show the creeper border under the heading. */
  divider?: boolean;
  /** Put a larger creeper border above the heading instead of below it. */
  dividerOnTop?: boolean;
  /** Heading level: h1 when the section opens its own page. */
  as?: "h1" | "h2";
}) {
  const dark = tone === "dark";
  const creeper = (top: boolean) => (
    <Reveal variant="draw" delay={top ? 0 : 180} duration={1100}>
      <CreeperDivider
        className={cn(
          top ? "mb-3 w-[13rem] sm:mb-5 sm:w-[26rem]" : "mt-3 w-[12rem] sm:mt-4 sm:w-[18rem]",
          align === "center" ? "mx-auto" : "-ml-2",
          dark && "opacity-90"
        )}
      />
    </Reveal>
  );
  return (
    <div className={cn(align === "center" ? "mx-auto text-center" : "text-left", "max-w-2xl", className)}>
      {divider && dividerOnTop ? creeper(true) : null}
      <Reveal>
        <Tag
          id={id}
          className={cn(
            "font-serif text-[2rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[2.6rem] lg:text-[2.9rem]",
            dark ? "text-cream-light" : "text-ink",
            titleClassName
          )}
        >
          {hindi ? (
            <span
              lang="hi"
              className={cn(
                "mb-1 block font-sans text-base font-medium tracking-normal sm:mb-1.5 sm:text-xl",
                dark ? "text-gold-light" : "text-[#9A6414]",
                hindiClassName
              )}
            >
              {hindi}
            </span>
          ) : null}
          {title}
        </Tag>
      </Reveal>
      {divider && !dividerOnTop ? creeper(false) : null}
      {subtitle ? (
        <Reveal delay={260}>
          <p className={cn("mt-4 text-pretty text-base font-medium leading-7 sm:text-[1.08rem]", dark ? "text-cream-light/90" : "text-ink/85")}>
            {subtitle}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
