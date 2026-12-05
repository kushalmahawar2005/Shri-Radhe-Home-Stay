import Image from "next/image";
import { Car, CarTaxiFront, Coffee, Droplets, GlassWater, MessageCircle, Users, Wifi } from "lucide-react";
import { HomeHeading } from "@/components/home/home-heading";
import { BirdPair, DeckleEdge } from "@/components/home/ornaments";
import { Reveal } from "@/components/home/motion";
import { cn } from "@/lib/utils";

const COMFORTS = [
  { icon: Coffee, title: "Tea, coffee & milk", sub: "Complimentary in every room" },
  { icon: Droplets, title: "Hot water, day and night", sub: "Attached bathroom with geyser" },
  { icon: Wifi, title: "Free WiFi", sub: "High-speed internet" },
  { icon: Car, title: "Private parking", sub: "On-site, safe and secure" },
  { icon: CarTaxiFront, title: "Taxi on request", sub: "Haldighati, Eklingji, Kumbhalgarh, Udaipur" },
  { icon: Users, title: "Rooms for families", sub: "Space for three to five guests" },
  { icon: GlassWater, title: "Mineral water", sub: "In every room" },
];

/**
 * Hairline joints of the lattice, like the knots of a jaali: placed where the
 * inner lines cross (two columns, four rows).
 */
const JOINTS = [25, 50, 75];

/** The little comforts, on the deep emerald of a Pichwai night sky. */
export function Comforts({ above, below, whatsappHref }: { above: string; below: string; whatsappHref: string }) {
  return (
    <section aria-labelledby="comforts-heading" className="relative bg-emerald text-cream-light">
      <DeckleEdge fill={above} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_0%,rgba(240,201,120,0.16),transparent_45%),radial-gradient(ellipse_at_0%_100%,rgba(240,201,120,0.08),transparent_40%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute right-3 top-6 w-28 sm:right-[6%] sm:top-10 sm:w-48 lg:w-56">
        <BirdPair className="home-float w-full" />
      </div>

      <div className="container relative py-14 lg:py-20">
        <HomeHeading
          id="comforts-heading"
          tone="dark"
          hindi="सुविधाएँ"
          title="Make more room for darshan."
          subtitle="Everything a pilgrim family needs is already here, so your day can be about the temple."
          className="pt-12 sm:pt-0"
        />

        <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          {/* The comfort that matters most, drawn: the walk to Mangla darshan. */}
          <Reveal className="flex">
            <figure className="flex w-full flex-col rounded-[22px] border border-gold-light/35 p-[7px] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.55)]">
              <div className="flex flex-1 flex-col overflow-hidden rounded-[16px] border border-gold-light/20 bg-emerald-dark">
                <div className="relative aspect-[3/4] overflow-hidden sm:aspect-[4/5] lg:aspect-auto lg:min-h-[480px] lg:flex-1">
                  {/* The photo fills the whole box (cover), kept on Shrinathji's face and shringar. */}
                  <Image
                    src="/images/shrinathji-shringar.webp"
                    alt="Shrinathji in green and gold shringar, framed by a silver arch and peacock feathers"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-[50%_30%]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-emerald-dark/70 to-transparent" aria-hidden="true" />
                  <span className="absolute bottom-[9%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold-light/45 bg-emerald-dark/85 px-3.5 py-1 text-[13px] font-semibold text-gold-light">
                    8 minutes on foot
                  </span>
                </div>
                <figcaption className="border-t border-gold-light/20 px-6 py-5 sm:px-7 sm:py-6">
                  <p className="font-serif text-[1.65rem] font-bold leading-tight text-cream-light sm:text-[2rem]">Walk to Mangla darshan</p>
                  <p className="mt-1.5 text-[15px] font-medium text-cream/90">Shrinathji Temple is an 8-minute walk</p>
                </figcaption>
              </div>
            </figure>
          </Reveal>

          {/* Everything else, set in one jharokha lattice. */}
          <Reveal delay={120} className="rounded-[22px] border border-gold-light/30 p-[7px]">
            <div className="relative h-full overflow-hidden rounded-[16px] border border-gold-light/15 bg-white/[0.02]">
              <ul className="grid h-full grid-cols-2 grid-rows-4">
                {COMFORTS.map(({ icon: Icon, title, sub }, i) => (
                  <li
                    key={title}
                    className={cn(
                      "flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:gap-4 sm:p-6",
                      i % 2 === 1 && "border-l border-gold-light/15",
                      i > 1 && "border-t border-gold-light/15"
                    )}
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center text-gold-light">
                      <Icon className="h-7 w-7" strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[1.02rem] font-bold leading-snug text-cream-light sm:text-[1.12rem]">{title}</span>
                      <span className="mt-1 block text-[13px] leading-5 text-cream/85 sm:text-sm">{sub}</span>
                    </span>
                  </li>
                ))}
                <li className="border-l border-t border-gold-light/15">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col gap-3 bg-gold-light/[0.07] p-4 transition-colors hover:bg-gold-light/[0.13] sm:flex-row sm:items-start sm:gap-4 sm:p-6"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center text-gold-light transition-transform group-hover:scale-110">
                      <MessageCircle className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[1.02rem] font-bold leading-snug text-gold-light sm:text-[1.12rem]">Need something else?</span>
                      <span className="mt-1 block text-[13px] leading-5 text-cream/80 underline decoration-gold-light/40 underline-offset-4 sm:text-sm">
                        Ask us on WhatsApp
                      </span>
                    </span>
                  </a>
                </li>
              </ul>
              {/* jaali joints where the hairlines cross */}
              {JOINTS.map((top) => (
                <span
                  key={top}
                  className="pointer-events-none absolute left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-gold-light/60 bg-emerald"
                  style={{ top: `${top}%` }}
                  aria-hidden="true"
                />
              ))}
            </div>
          </Reveal>
        </div>
      </div>
      <DeckleEdge fill={below} flip />
    </section>
  );
}
