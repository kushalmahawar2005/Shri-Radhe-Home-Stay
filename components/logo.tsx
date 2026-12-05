import Image from "next/image";
import { FeatherMark } from "@/components/decor";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** Serif wordmark + logo mark. `invert` for dark backgrounds (footer). */
export function Logo({
  invert = false,
  name,
  shortName,
  logo,
  animated = false,
  size = "default",
}: {
  invert?: boolean;
  /** "lg" sets the wordmark larger and heavier, for the header. */
  size?: "default" | "lg";
  /** Header only: a slight lift on hover and a sheen across the name. */
  animated?: boolean;
  name?: string;
  shortName?: string;
  logo?: string | null;
}) {
  const _name = name ?? siteConfig.name;
  const _shortName = shortName ?? siteConfig.shortName;
  const _logo = logo !== undefined ? logo : siteConfig.logo;
  return (
    <span className={cn("inline-flex items-center gap-2.5", animated && "group/logo")}>
      {_logo ? (
        <span className="relative shrink-0">
          <Image
            src={_logo}
            alt={`${_name} logo`}
            width={125}
            height={120}
            priority
            className={cn(
              "h-14 w-auto object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)] md:h-16",
              animated && "transition-transform duration-500 group-hover/logo:scale-105"
            )}
          />
        </span>
      ) : (
        <FeatherMark
          className={cn("h-9 w-9", invert ? "text-gold-light" : "text-gold")}
        />
      )}
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif font-bold tracking-wide",
            size === "lg" ? "text-[1.85rem] md:text-[2.25rem] lg:text-[1.95rem] xl:text-[2.25rem]" : "text-[1.7rem] md:text-[2rem]",
            invert ? "text-cream-light" : "text-emerald",
          )}
        >
          {_shortName}
        </span>
        <span
          className={cn(
            "mt-0.5 uppercase tracking-[0.32em]",
            size === "lg" ? "text-[0.8rem] font-bold md:text-[0.9rem] lg:text-[0.8rem] xl:text-[0.9rem]" : "text-[0.75rem] font-semibold md:text-[0.82rem]",
            invert ? "text-gold-light" : "text-gold-dark",
            animated && "transition-[letter-spacing] duration-500 group-hover/logo:tracking-[0.42em]"
          )}
        >
          Villa Stay
        </span>
      </span>
    </span>
  );
}
