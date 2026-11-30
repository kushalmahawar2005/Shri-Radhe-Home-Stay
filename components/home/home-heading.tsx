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
}: {
  id?: string;
  hindi?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  align?: "center" | "left";
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div className={cn(align === "center" ? "mx-auto text-center" : "text-left", "max-w-2xl", className)}>
      <Reveal>
        <h2
          id={id}
          className={cn(
            "font-serif text-[2rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[2.6rem] lg:text-[2.9rem]",
            dark ? "text-cream-light" : "text-emerald"
          )}
        >
          {hindi ? (
            <span
              lang="hi"
              className={cn(
                "mb-1.5 block font-sans text-lg font-medium tracking-normal sm:text-xl",
                dark ? "text-gold-light" : "text-[#7f5520]"
              )}
            >
              {hindi}
            </span>
          ) : null}
          {title}
        </h2>
      </Reveal>
      <Reveal variant="draw" delay={180} duration={1100}>
        <CreeperDivider
          className={cn("mt-4 w-[15rem] sm:w-[18rem]", align === "center" ? "mx-auto" : "-ml-2", dark && "opacity-90")}
        />
      </Reveal>
      {subtitle ? (
        <Reveal delay={260}>
          <p className={cn("mt-4 text-pretty text-base leading-7 sm:text-[1.05rem]", dark ? "text-cream/80" : "text-ink/75")}>
            {subtitle}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
