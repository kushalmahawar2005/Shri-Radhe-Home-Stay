import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { about, siteConfig } from "@/lib/site-config";
import { getBrand, getContact } from "@/lib/content-store";
import { breadcrumbSchema } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { InvitationBand } from "@/components/heritage";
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

      {/* The family's story beside the house itself. */}
      <section className="bg-cream pb-14 pt-6 sm:pt-8 lg:pb-20">
        <div className="container">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
            <div className="max-w-xl">
              <h1 className="font-serif text-[2.4rem] font-semibold leading-[1.05] text-ink sm:text-[3.2rem]">
                A Nathdwara family, with a home for devotees
              </h1>
              <p className="mt-5 text-lg leading-8 text-ink/85">{about.story[0]}</p>
              {about.story.slice(1).map((p) => (
                <p key={p} className="mt-3 text-lg leading-8 text-ink/85">
                  {p}
                </p>
              ))}
              <p className="mt-3 text-lg leading-8 text-ink/85">{about.intro}</p>
            </div>
            <figure className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-cream-alt">
              <Image
                src="/images/building.jpg"
                alt={`${brand.name}, Nathdwara`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover object-[center_65%]"
              />
            </figure>
          </div>

          {/* Four short reasons, in one quiet strip. */}
          <ul className="mt-10 grid grid-cols-2 overflow-hidden rounded-[1.25rem] border border-ink/[0.08] bg-white lg:grid-cols-4">
            {about.storyBadges.map((b, i) => (
              <li
                key={b.title}
                className={cn(
                  "flex items-start gap-3 px-4 py-5 sm:px-6 sm:py-6",
                  i % 2 === 1 && "border-l border-ink/[0.07]",
                  i > 1 && "border-t border-ink/[0.07] lg:border-t-0",
                  i === 2 && "lg:border-l"
                )}
              >
                <Icon name={b.icon} className="mt-0.5 h-6 w-6 shrink-0 text-ink/70" />
                <div>
                  <h2 className="text-[0.98rem] font-semibold leading-snug text-ink">{b.title}</h2>
                  <p className="mt-0.5 text-sm text-ink/65">{b.sub}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The family's creed, set large, with a room they keep. */}
      <section className="bg-cream-alt py-14 lg:py-20">
        <div className="container grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          <figure className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-cream lg:order-2">
            <Image
              src="/images/rooms/madhuvan/03.webp"
              alt="Bright Madhuvan room with two double beds at Shri Radha Villa Stay"
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 45vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-cover object-[center_65%]"
            />
          </figure>
          <div className="lg:order-1">
            <p lang="sa" className="font-sans text-[2.6rem] font-semibold leading-[1.15] text-ink sm:text-[3.4rem]">
              अतिथि देवो भव
            </p>
            <h2 className="mt-2 font-serif text-[1.6rem] font-semibold leading-tight text-ink/80 sm:text-[1.9rem]">
              Atithi Devo Bhava. The guest is God.
            </h2>
            <p className="mt-5 max-w-[46ch] text-lg leading-8 text-ink/85">
              We live in Nathdwara and run the villa ourselves. Ask us about darshan timings, a taxi to Haldighati or where to eat, and you will get an answer from the family, not a call centre.
            </p>
          </div>
        </div>
      </section>

      {/* What every guest can count on. */}
      <section className="bg-cream py-14 lg:py-20">
        <div className="container">
          <h2 className="text-center font-serif text-[2rem] font-semibold leading-tight text-ink sm:text-[2.4rem]">What you can expect</h2>
          <ul className="mx-auto mt-8 grid max-w-5xl gap-px overflow-hidden rounded-[1.25rem] border border-ink/[0.08] bg-ink/[0.07] sm:grid-cols-2 lg:grid-cols-3">
            {about.promises.map((p) => (
              <li key={p.title} className="flex items-start gap-4 bg-white px-5 py-6 sm:px-7">
                <Icon name={p.icon} className="mt-0.5 h-6 w-6 shrink-0 text-ink/70" />
                <div>
                  <h3 className="text-[1.02rem] font-semibold leading-snug text-ink">{p.title}</h3>
                  <p className="mt-1 text-[0.95rem] text-ink/70">{p.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-cream-alt py-10 sm:py-14 md:py-16">
        <div className="container">
          <InvitationBand
            title="Come and stay with us"
            text={`Send your dates on WhatsApp, or book online with a ₹${siteConfig.advanceAmount} advance.`}
            actions={
              <>
                <Button asChild variant="white">
                  <Link href="/booking">Book your stay</Link>
                </Button>
                <Button asChild variant="gold">
                  <a href={contact.links.whatsappPrimary} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" /> WhatsApp us
                  </a>
                </Button>
              </>
            }
          />
        </div>
      </section>
    </>
  );
}
