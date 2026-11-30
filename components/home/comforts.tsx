import { Car, CarTaxiFront, Coffee, Droplets, Footprints, GlassWater, Users, Wifi } from "lucide-react";
import { HomeHeading } from "@/components/home/home-heading";
import { BirdPair, DeckleEdge } from "@/components/home/ornaments";
import { Reveal } from "@/components/home/motion";

const COMFORTS = [
  { icon: Footprints, title: "Walk to Mangla darshan", sub: "Shrinathji Temple is an 8-minute walk" },
  { icon: Coffee, title: "Tea, coffee & milk", sub: "Complimentary in every room" },
  { icon: Droplets, title: "Hot water, day and night", sub: "Attached bathroom with geyser" },
  { icon: Wifi, title: "Free WiFi", sub: "High-speed internet" },
  { icon: Car, title: "Private parking", sub: "On-site, safe and secure" },
  { icon: CarTaxiFront, title: "Taxi on request", sub: "Haldighati, Eklingji, Kumbhalgarh, Udaipur" },
  { icon: Users, title: "Rooms for families", sub: "Space for three to five guests" },
  { icon: GlassWater, title: "Mineral water", sub: "In every room" },
];

/** The little comforts, on the deep emerald of a Pichwai night sky. */
export function Comforts({ above, below }: { above: string; below: string }) {
  return (
    <section aria-labelledby="comforts-heading" className="relative bg-emerald text-cream-light">
      <DeckleEdge fill={above} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_0%,rgba(224,199,126,0.16),transparent_45%),radial-gradient(ellipse_at_0%_100%,rgba(224,199,126,0.08),transparent_40%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute right-3 top-6 w-28 sm:right-[6%] sm:top-10 sm:w-48 lg:w-56">
        <BirdPair className="home-float w-full" />
      </div>

      <div className="container relative py-14 sm:py-20">
        <HomeHeading
          id="comforts-heading"
          tone="dark"
          align="left"
          hindi="सुविधाएँ"
          title="Make more room for darshan."
          subtitle="Everything a pilgrim family needs is already here, so your day can be about the temple."
          className="pr-24 sm:pr-0"
        />

        <ul className="mt-10 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-y-10">
          {COMFORTS.map(({ icon: Icon, title, sub }, i) => (
            <Reveal as="li" key={title} delay={(i % 4) * 90} className="flex items-center gap-4 border-b border-cream-light/10 py-3.5 last:border-0 lg:flex-col lg:items-start lg:border-0 lg:py-0">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold-light/45 bg-white/[0.06] text-gold-light">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-serif text-lg font-semibold leading-snug text-cream-light lg:text-xl">{title}</span>
                <span className="mt-0.5 block text-sm leading-5 text-cream/70">{sub}</span>
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
      <DeckleEdge fill={below} flip />
    </section>
  );
}
