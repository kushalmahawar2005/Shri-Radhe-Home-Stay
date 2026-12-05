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
  title: "About Our Family Homestay",
  description:
    "Meet the local family behind Shri Radha Villa Stay, a clean and peaceful homestay for pilgrims, an 8 minute walk from Shrinathji Temple in Nathdwara.",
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
      <section className="bg-cream pb-10 pt-5 sm:pb-14 sm:pt-8 lg:pb-20">
        <div className="container">
          <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
            <div className="max-w-xl">
              <h1 className="font-serif text-[1.9rem] font-semibold leading-[1.08] text-ink sm:text-[3.2rem]">
                A Nathdwara family, with a home for devotees
              </h1>
              <p className="mt-3 text-base leading-7 text-ink/85 sm:mt-5 sm:text-lg sm:leading-8">{about.story[0]}</p>
              {about.story.slice(1).map((p) => (
                <p key={p} className="mt-3 hidden text-lg leading-8 text-ink/85 sm:block">
                  {p}
                </p>
              ))}
              <p className="mt-3 hidden text-lg leading-8 text-ink/85 sm:block">{about.intro}</p>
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
          <ul className="mt-6 grid grid-cols-2 sm:mt-10 overflow-hidden rounded-[1.25rem] border border-ink/[0.08] bg-white lg:grid-cols-4">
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
      <section className="bg-cream-alt py-10 sm:py-14 lg:py-20">
        <div className="container grid items-center gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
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
            <p lang="sa" className="font-sans text-[2rem] font-semibold leading-[1.15] text-ink sm:text-[3.4rem]">
              अतिथि देवो भव
            </p>
            <h2 className="mt-1 font-serif text-[1.35rem] font-semibold leading-tight text-ink/80 sm:mt-2 sm:text-[1.9rem]">
              Atithi Devo Bhava. The guest is God.
            </h2>
            <p className="mt-3 max-w-[46ch] text-base leading-7 text-ink/85 sm:mt-5 sm:text-lg sm:leading-8">
              We live in Nathdwara and run the villa ourselves. Ask us about darshan timings, a taxi to Haldighati or where to eat, and you will get an answer from the family, not a call centre.
            </p>
          </div>
        </div>
      </section>

      {/* What every guest can count on. */}
      <section className="bg-cream py-10 sm:py-14 lg:py-20">
        <div className="container">
          <h2 className="text-center font-serif text-[1.6rem] font-semibold leading-tight text-ink sm:text-[2.4rem]">What you can expect</h2>
          <ul className="mx-auto mt-5 grid sm:mt-8 max-w-5xl gap-px overflow-hidden rounded-[1.25rem] border border-ink/[0.08] bg-ink/[0.07] sm:grid-cols-2 lg:grid-cols-3">
            {about.promises.map((p) => (
              <li key={p.title} className="flex items-start gap-3.5 bg-white px-4 py-4 sm:gap-4 sm:px-7 sm:py-6">
                <Icon name={p.icon} className="mt-0.5 h-6 w-6 shrink-0 text-ink/70" />
                <div>
                  <h3 className="text-[1.02rem] font-semibold leading-snug text-ink">{p.title}</h3>
                  <p className="mt-0.5 text-sm text-ink/70 sm:mt-1 sm:text-[0.95rem]">{p.desc}</p>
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
