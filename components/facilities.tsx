import { siteConfig } from "@/lib/site-config";
import { SectionHeading } from "@/components/section-heading";
import { AmenityIcon } from "@/components/amenity-icon";
import { PichwaiFrame } from "@/components/heritage";
import { cn } from "@/lib/utils";

/** Comforts that come with the room itself; everything else belongs to the villa. */
const IN_ROOM = /\bac\b|water|bath|wi-?fi|tea|coffee|mineral/i;

/**
 * "Our Facilities", set as one framed list rather than a wall of tiles: a
 * double gold rule like the border of a Pichwai, the comforts split into what
 * is in your room and what the villa shares, each with its line icon.
 */
export function Facilities({ compact = false, onPhoto = false }: { compact?: boolean; /** Set over a dark photo: the heading turns light. */ onPhoto?: boolean }) {
  const groups = [
    { title: "In every room", items: siteConfig.facilities.filter((f) => IN_ROOM.test(f.label)) },
    { title: "Around the villa", items: siteConfig.facilities.filter((f) => !IN_ROOM.test(f.label)) },
  ].filter((g) => g.items.length);

  return (
    <div id="facilities">
      <SectionHeading title="Our Facilities" align={compact ? "left" : "center"} invert={onPhoto} />

      <PichwaiFrame className="mx-auto mt-6 max-w-4xl lg:mt-10" innerClassName="px-5 py-7 sm:px-10 sm:py-9">
          <div className={cn("grid gap-x-12 gap-y-9", !compact && "md:grid-cols-2")}>
            {groups.map((g) => (
              <section key={g.title} aria-label={g.title}>
                <h3 className="font-serif text-[1.45rem] font-bold leading-tight text-ink">{g.title}</h3>
                <ul className="mt-3 divide-y divide-ui-hair">
                  {g.items.map((f) => (
                    <li key={f.label} className="flex items-center gap-4 py-3">
                      <AmenityIcon label={f.label} />
                      <span className="text-[15.5px] text-ink">{f.label}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
      </PichwaiFrame>
    </div>
  );
}
