import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { HomeHeading } from "@/components/home/home-heading";
import { CreeperDivider } from "@/components/home/ornaments";
import { Reveal } from "@/components/home/motion";
import { BLUR_DATA_URL } from "@/lib/utils";

const ARCH = "50% 50% 1rem 1rem / 22% 22% 1rem 1rem";

/** Darshan, Pichwai and the day trips around town. */
export function Nathdwara() {
  const [darshan, ...culture] = siteConfig.divineEnergy;
  return (
    <section id="nearby" aria-labelledby="nathdwara-heading" className="heritage-wash relative isolate overflow-x-clip bg-cream-alt py-16 lg:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-cream-alt/75" aria-hidden="true" />
      <div className="container">
        <HomeHeading
          id="nathdwara-heading"
          hindi="श्रीनाथजी की नगरी"
          title="A town filled with art and devotion"
          subtitle="Darshan, Pichwai art and day trips, all close by."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          {/* Shrinathji, framed like the shrine's own arch */}
          <figure className="relative mx-auto w-full max-w-md self-start lg:max-w-none">
            <div className="absolute -inset-2.5 border border-gold/50" style={{ borderRadius: ARCH }} aria-hidden="true" />
            <Reveal variant="arch" duration={1400} className="relative aspect-[4/5] overflow-hidden bg-[#1c2550] shadow-card" style={{ borderRadius: ARCH }}>
              <Image src={darshan.image} alt={darshan.alt} fill sizes="(max-width: 1024px) 90vw, 40vw" className="object-cover" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101a33]/90 via-[#101a33]/50 to-transparent px-6 pb-6 pt-16 text-cream-light">
                <span className="block font-serif text-[1.75rem] font-bold">{darshan.title}</span>
                <span className="mt-1 block text-[0.95rem] font-medium text-cream-light/95">{darshan.caption}</span>
              </figcaption>
            </Reveal>
          </figure>

          <div className="flex flex-col gap-5">
            {culture.map((item, i) => (
              <Reveal as="figure" variant="right" delay={150 + i * 120} key={item.title} className="grid grid-cols-[7.5rem_1fr] items-center gap-4 rounded-2xl border border-gold/30 bg-cream-light p-3 shadow-soft sm:grid-cols-[10rem_1fr] sm:gap-6">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-cream-alt">
                  <Image src={item.image} alt={item.alt} fill sizes="160px" className="object-cover" />
                </div>
                <figcaption className="pr-2">
                  <span className="block font-serif text-[1.4rem] font-bold leading-tight text-ink sm:text-[1.65rem]">{item.title}</span>
                  <span className="mt-1.5 block text-[0.95rem] font-medium leading-6 text-ink/80">{item.caption}</span>
                </figcaption>
              </Reveal>
            ))}

            <div className="mt-3">
              <h3 className="font-serif text-[1.75rem] font-bold text-emerald">Worth the short trip</h3>
              <CreeperDivider className="-ml-2 mt-2 w-48" />
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {siteConfig.nearby.map((place, i) => (
                  <Reveal as="li" variant="pop" delay={i * 90} key={place.name} className="overflow-hidden rounded-xl border border-gold/30 bg-cream-light shadow-soft">
                    <div className="relative aspect-[4/3.2] bg-cream-alt">
                      <Image src={place.image} alt={place.alt} fill sizes="(max-width: 640px) 45vw, 180px" placeholder="blur" blurDataURL={BLUR_DATA_URL} className="object-cover" />
                    </div>
                    <div className="px-2.5 py-2">
                      <p className="truncate text-sm font-semibold text-ink">{place.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-[#8a4f22]">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {place.distance}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </ul>
              <Link
                href="/attractions"
                className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald underline decoration-gold/60 decoration-2 underline-offset-[6px] hover:decoration-emerald"
              >
                See all nearby attractions
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
