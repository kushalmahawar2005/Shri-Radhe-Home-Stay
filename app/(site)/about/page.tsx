import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Star, MessageCircle } from "lucide-react";
import { about } from "@/lib/site-config";
import { getBrand, getContact } from "@/lib/content-store";
import { breadcrumbSchema } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/reveal";
import { Eyebrow } from "@/components/decor";
import { SectionHeading } from "@/components/section-heading";
import { ArchFrame, DiyaGlyph, PichwaiFrame } from "@/components/heritage";
import { CreeperDivider } from "@/components/home/ornaments";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About Our Family-Run Home Stay in Nathdwara",
  description:
    "Shri Radha Villa Stay is a family-run home stay in Nathdwara — born out of love and devotion to give pilgrims a peaceful, clean and comfortable stay an 8 minute walk from Shrinathji Temple.",
  keywords: [
    "family run homestay Nathdwara",
    "about Shri Radha Villa Stay",
    "trusted home stay Nathdwara",
  ],
  alternates: { canonical: "/about/" },
};

/**
 * Hairlines between the six promises, so they read as one lattice at every
 * width: one column on phones, two on tablets, three on desktop.
 */
const LATTICE = [
  "",
  "border-t sm:border-t-0 sm:border-l",
  "border-t lg:border-t-0 lg:border-l",
  "border-t sm:border-l lg:border-l-0",
  "border-t lg:border-l",
  "border-t sm:border-l",
];

export default async function AboutPage() {
  const [brand, contact] = await Promise.all([getBrand(), getContact()]);
  return (
    <>
      <Schema
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />

      {/* ── page header ── */}
      <section className="bg-cream-gradient py-5 sm:py-10 md:py-14">
        <div className="container grid items-center gap-5 sm:gap-8 lg:grid-cols-2">
          <Reveal className="flex flex-col items-center gap-2 text-center sm:gap-4">
            <Eyebrow className="hidden sm:flex">About Us</Eyebrow>
            <h1 className="font-serif text-3xl font-bold leading-tight text-ink sm:text-5xl">
              About <span className="text-emerald">Us</span>
            </h1>
            <p className="text-lg font-semibold text-[#8a4f22] sm:text-xl">
              {about.tagline}
            </p>
            <p className="max-w-xl text-base font-medium leading-7 text-ink/85 sm:text-lg">{about.intro}</p>
          </Reveal>

          <Reveal delay={0.1}>
            <figure className="relative aspect-[3/2] overflow-hidden rounded-[1rem] sm:aspect-[4/3] sm:rounded-2xl border border-gold/30 shadow-card">
              <Image
                src="/images/building.jpg"
                alt={`${brand.name}, Nathdwara`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover object-[center_65%]"
              />
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ── our story ── */}
      <section className="bg-cream py-14 sm:py-20">
        <div className="container">
          <SectionHeading title="Our Story" />

          <div className="mx-auto mt-10 grid max-w-5xl items-center gap-10 sm:mt-14 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-14">
            <Reveal>
              <ArchFrame className="mx-auto w-full max-w-[360px] md:max-w-none">
                <div className="relative aspect-[4/5]">
                  <Image
                    src="/images/rooms/madhuvan/03.webp"
                    alt="Bright Madhuvan room with two double beds at Shri Radha Villa Stay"
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 360px, 40vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover object-[center_65%]"
                  />
                </div>
              </ArchFrame>
            </Reveal>

            <Reveal delay={0.1} className="max-w-[62ch]">
              <p className="font-serif text-[1.5rem] font-semibold leading-[1.45] text-ink first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-serif first-letter:text-[3.7rem] first-letter:font-bold first-letter:leading-[0.8] first-letter:text-gold-dark sm:text-[1.55rem]">
                {about.story[0]}
              </p>
              {about.story.slice(1).map((p) => (
                <p key={p} className="mt-5 text-lg font-medium leading-8 text-ink/85">
                  {p}
                </p>
              ))}
            </Reveal>
          </div>

          {/* story badges, set into one emerald band like the home page's comforts */}
          <div className="relative isolate mx-auto mt-14 max-w-5xl overflow-hidden rounded-[20px] bg-emerald text-cream-light shadow-card sm:mt-16">
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[url('/images/heritage-jaali.svg')] bg-[length:200px_200px] opacity-90" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(224,199,126,0.18),transparent_60%)]" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-[7px] rounded-[14px] border border-gold-light/30" aria-hidden="true" />
            <ul className="grid grid-cols-2 lg:grid-cols-4">
              {about.storyBadges.map((b, i) => (
                <li
                  key={b.title}
                  className={cn(
                    "flex flex-col items-center px-4 py-7 text-center sm:px-6 sm:py-9",
                    i % 2 === 1 && "border-l border-gold-light/20",
                    i > 1 && "border-t border-gold-light/20 lg:border-t-0",
                    i === 2 && "lg:border-l"
                  )}
                >
                  <span className="grid h-10 w-10 place-items-center text-gold-light">
                    <Icon name={b.icon} className="h-8 w-8" />
                  </span>
                  <h3 className="mt-4 font-sans text-base font-bold leading-tight sm:text-[1.1rem]">{b.title}</h3>
                  <p className="mt-1.5 text-sm font-medium leading-5 text-cream-light/90">{b.sub}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── meet your hosts: the family's creed, set large ── */}
      <section className="bg-cream-alt py-14 sm:py-20">
        <div className="container">
          <SectionHeading title="Meet Your Hosts" />

          <div className="mx-auto mt-10 grid max-w-5xl items-center gap-10 sm:mt-14 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-14">
            <Reveal className="text-center md:order-2 md:text-left">
              <DiyaGlyph className="mx-auto h-14 w-20 md:mx-0" />
              <p lang="sa" className="mt-4 font-sans text-[2.6rem] font-semibold leading-[1.15] text-[#7f5520] sm:text-[3.2rem]">
                अतिथि देवो भव
              </p>
              <h3 className="mt-2 font-serif text-[1.75rem] font-bold leading-tight text-emerald sm:text-[2rem]">
                Atithi Devo Bhava
              </h3>
              <p className="mt-1 text-base font-semibold text-[#8a4f22]">(Guest is God)</p>
              <CreeperDivider className="mx-auto mt-5 w-[13rem] md:-ml-2 md:mr-0" />
              <p className="mx-auto mt-5 max-w-[44ch] text-lg font-medium leading-8 text-ink/85 md:mx-0">
                A local Nathdwara family. We look after every guest{" "}
                <strong className="font-bold text-emerald">personally</strong>.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="md:order-1">
              <ArchFrame className="mx-auto w-full max-w-[380px] md:max-w-none">
                <div className="relative aspect-[4/4.6]">
                  <Image
                    src={about.hosts[0].image}
                    alt="The host family of Shri Radha Villa Stay"
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 380px, 45vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover object-[center_60%]"
                  />
                </div>
              </ArchFrame>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── hospitality promise: six vows in one framed lattice ── */}
      <section className="bg-cream py-14 sm:py-20">
        <div className="container">
          <SectionHeading title="Our Hospitality Promise" />

          <PichwaiFrame className="mx-auto mt-10 max-w-5xl sm:mt-14" innerClassName="overflow-hidden">
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
              {about.promises.map((p, i) => (
                <li
                  key={p.title}
                  className={cn(
                    "flex items-start gap-4 border-ui-hair px-5 py-6 sm:px-7 sm:py-8",
                    LATTICE[i]
                  )}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center text-emerald">
                    <Icon name={p.icon} className="h-7 w-7" />
                  </span>
                  <div>
                    <h3 className="font-sans text-[1.05rem] font-bold leading-tight text-ink">{p.title}</h3>
                    <p className="mt-1 text-[15px] font-medium leading-6 text-ink/80">{p.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </PichwaiFrame>
        </div>
      </section>

      {/* ── guest experience / CTA ── */}
      <section className="bg-cream-alt py-14 sm:py-20">
        <div className="container mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-14">
          <Reveal className="text-center md:text-left">
            <h2 className="font-serif text-[1.9rem] font-semibold leading-[1.1] tracking-[-0.02em] text-emerald sm:text-[2.5rem]">
              Blessings & Comfort, Together
            </h2>
            <CreeperDivider className="mx-auto mt-4 w-[14rem] md:-ml-2 md:mr-0" />
            <p className="mx-auto mt-5 max-w-[48ch] text-lg font-medium leading-8 text-ink/85 md:mx-0">
              Your blessings keep us going.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 md:justify-start">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-gold text-gold" aria-hidden="true" />
              ))}
              <span className="ml-2 text-sm font-bold text-ink">5 / 5 · Happy Guests</span>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <Button asChild variant="primary">
                <Link href="/booking">Book Your Stay</Link>
              </Button>
              <Button asChild variant="gold">
                <a href={contact.links.whatsappPrimary} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" /> WhatsApp Us
                </a>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <ArchFrame className="mx-auto w-full max-w-[380px] md:max-w-none">
              <div className="relative aspect-[4/4.4]">
                <Image
                  src="/images/rooms/makhan-chor/01.webp"
                  alt="Makhan Chor room with two double beds and Rajasthani artwork"
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 380px, 40vw"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="object-cover object-[center_65%]"
                />
              </div>
            </ArchFrame>
          </Reveal>
        </div>
      </section>
    </>
  );
}
