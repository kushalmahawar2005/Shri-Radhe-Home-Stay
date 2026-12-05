import Image from "next/image";
import { Instagram, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import type { getContact } from "@/lib/content-store";
import { HomeHeading } from "@/components/home/home-heading";
import { Reveal } from "@/components/home/motion";
import { DeckleEdge, KadambaBranch } from "@/components/home/ornaments";
import { BLUR_DATA_URL } from "@/lib/utils";

type Contact = Awaited<ReturnType<typeof getContact>>;

const ARCH = "50% 50% 1rem 1rem / 24% 24% 1rem 1rem";

/** Address, phones and the map. */
export function FindUs({ brandName, contact }: { brandName: string; contact: Contact }) {
  const { address, phones, links } = contact;
  return (
    <section id="find-us" aria-labelledby="find-heading" className="overflow-x-clip bg-cream-light py-16 lg:py-24">
      <div className="container grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-14">
        <div>
          <HomeHeading id="find-heading" hindi="पता" title="Find us in Nathdwara" />
          <Reveal as="ul" delay={150} className="mx-auto mt-7 block w-fit space-y-5 text-ink/85">
            <li className="flex gap-4">
              <span className="grid h-6 w-6 shrink-0 place-items-center text-[#8a4f22]"><MapPin className="h-5 w-5" aria-hidden="true" /></span>
              <span className="leading-6">
                <span className="block font-semibold text-ink">{brandName}</span>
                {address.full}
              </span>
            </li>
            <li className="flex items-center gap-4">
              <span className="grid h-6 w-6 shrink-0 place-items-center text-[#8a4f22]"><Phone className="h-5 w-5" aria-hidden="true" /></span>
              <span className="flex flex-wrap gap-x-3 gap-y-1 font-medium">
                <a className="underline decoration-gold/50 underline-offset-4 hover:text-ink" href={phones.telPrimary}>{phones.primary}</a>
                {phones.secondary ? (
                  <a className="underline decoration-gold/50 underline-offset-4 hover:text-ink" href={phones.telSecondary}>{phones.secondary}</a>
                ) : null}
              </span>
            </li>
            <li className="flex items-center gap-4">
              <span className="grid h-6 w-6 shrink-0 place-items-center text-[#8a4f22]"><Instagram className="h-5 w-5" aria-hidden="true" /></span>
              <a href={links.instagram} target="_blank" rel="noopener noreferrer" className="font-medium underline decoration-gold/50 underline-offset-4 hover:text-ink">
                {links.instagramHandle}
              </a>
            </li>
          </Reveal>
          <a
            href={links.mapsDirections}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto mt-8 flex h-12 w-fit items-center gap-2 rounded-full border-2 border-gold px-7 text-sm font-semibold text-ink transition-colors hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            Get directions
          </a>
        </div>

        <Reveal variant="right" duration={1000} className="relative overflow-hidden rounded-[1.5rem] border border-gold/35 bg-cream-alt shadow-card">
          <iframe
            title={`Map showing ${brandName} in Nathdwara`}
            src={links.mapsEmbed}
            className="block h-[340px] w-full sm:h-[420px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </Reveal>
      </div>
    </section>
  );
}

/** The four things Nathdwara is best known for, with one plain line each. */
const FAMOUS: [string, string][] = [
  ["Shrinathji Temple", "Eight darshans a day"],
  ["Statue of Belief", "369 ft statue of Shiva"],
  ["Pichwai paintings", "The town's own art"],
  ["Annakut utsav", "The day after Diwali"],
];

/** The closing invitation. */
export function ClosingCta({ contact, above }: { contact: Contact; above: string }) {
  const { phones, links } = contact;
  return (
    <section aria-labelledby="cta-heading" className="relative overflow-hidden bg-gradient-to-b from-emerald from-60% to-emerald-dark text-cream-light">
      <DeckleEdge fill={above} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_20%,rgba(240,201,120,0.18),transparent_42%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-6 top-2 w-[180px] -scale-x-100 sm:w-[280px] md:hidden xl:block">
        <KadambaBranch className="home-sway w-full" />
      </div>

      <div className="container relative grid items-center gap-10 pb-14 pt-14 lg:pb-20 lg:pt-20 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <HomeHeading
            id="cta-heading"
            tone="dark"
            hindi="जय श्री कृष्ण"
            title="Planning your Nathdwara visit?"
            subtitle="Rooms fill fast on festival days. Call or WhatsApp to hold yours."
          />
          <Reveal delay={320} className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a
              href={links.whatsappPrimary}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-7 text-[0.95rem] font-semibold text-ink shadow-soft transition-colors hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-light focus-visible:ring-offset-2 focus-visible:ring-offset-emerald"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp us
            </a>
            <a
              href={phones.telPrimary}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-cream-light/70 px-7 text-[0.95rem] font-semibold text-cream-light transition-colors hover:bg-cream-light/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-light focus-visible:ring-offset-2 focus-visible:ring-offset-emerald"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {phones.primary}
            </a>
          </Reveal>

          {/* What Nathdwara is known for: only the four things most visitors come for. */}
          <Reveal delay={420} className="mt-10 border-t border-cream-light/15 pt-7">
            <p className="text-center font-serif text-xl font-semibold text-cream-light">Famous in Nathdwara</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 text-center lg:grid-cols-4">
              {FAMOUS.map(([name, note]) => (
                <li key={name}>
                  <p className="text-[0.95rem] font-semibold leading-snug text-cream-light">{name}</p>
                  <p className="mt-0.5 text-[0.82rem] leading-snug text-cream-light/70">{note}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="relative mx-auto hidden w-full max-w-sm md:block">
          <div className="absolute -inset-2.5 border border-gold-light/50" style={{ borderRadius: ARCH }} aria-hidden="true" />
          <Reveal variant="arch" duration={1300} className="relative aspect-[4/4.6] overflow-hidden bg-emerald-dark" style={{ borderRadius: ARCH }}>
            <Image
              src="/images/nearby-temple-illustration.webp"
              alt="Watercolour of a Nathdwara temple gateway with marigold garlands and pilgrims"
              fill
              sizes="(max-width: 768px) 0px, 380px"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-cover"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
