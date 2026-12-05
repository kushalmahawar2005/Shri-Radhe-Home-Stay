import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Plane, TrainFront, Bus, Sun } from "lucide-react";
import { getContact, getBrand } from "@/lib/content-store";
import { attractions } from "@/lib/site-config";
import { absoluteUrl, breadcrumbSchema, faqSchema, SITE_URL } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/section-heading";
import { FaqAccordion } from "@/components/faq-accordion";
import { Reveal } from "@/components/reveal";
import { Eyebrow } from "@/components/decor";
import { DarshanDay } from "@/components/darshan-day";
import { BLUR_DATA_URL } from "@/lib/utils";

export const revalidate = 3600;

const TITLE = "Nathdwara Guide & Darshan Timings";
const DESCRIPTION =
  "Shrinathji darshan timings, how to reach Nathdwara by air, train and road, the best time to visit, nearby places and where to stay near the temple.";

/** Change UPDATED whenever timings or travel facts on this page are checked again. */
const PUBLISHED = "2026-10-27";
const UPDATED = "2026-12-06";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Nathdwara travel guide",
    "Shrinathji darshan timing",
    "Nathdwara temple timings",
    "how to reach Nathdwara",
    "Nathdwara to Udaipur distance",
    "best time to visit Nathdwara",
    "Nathdwara trip plan",
    "places to visit in Nathdwara",
  ],
  alternates: { canonical: "/nathdwara-guide/" },
  openGraph: {
    type: "article",
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/nathdwara-guide"),
    images: [{ url: "/images/temple.jpg", alt: "Nathdwara temple town, Rajasthan" }],
  },
};

/**
 * The eight daily darshans of Shrinathji. Timings shift with the season and
 * with festivals, so the page says so plainly rather than pretending these
 * are fixed — guests should always confirm on the day.
 */
const DARSHAN = [
  { name: "Mangla", time: "Early morning, around 5:30 – 6:15 AM", note: "The first darshan of the day", from: 5.5, to: 6.25 },
  { name: "Shringar", time: "Around 7:15 – 8:00 AM", note: "Shrinathji adorned for the day", from: 7.25, to: 8 },
  { name: "Gwal", time: "Around 9:15 – 9:30 AM", note: "Short darshan", from: 9.25, to: 9.5 },
  { name: "Rajbhog", time: "Around 11:15 AM – 12:15 PM", note: "The main midday darshan", from: 11.25, to: 12.25 },
  { name: "Uthapan", time: "Around 3:45 – 4:15 PM", note: "After the afternoon rest", from: 15.75, to: 16.25 },
  { name: "Bhog", time: "Around 4:45 – 5:00 PM", note: "Short darshan", from: 16.75, to: 17 },
  { name: "Aarti", time: "Around 5:15 – 6:00 PM", note: "Evening aarti", from: 17.25, to: 18 },
  { name: "Shayan", time: "Around 6:30 – 7:00 PM", note: "The final darshan of the day", from: 18.5, to: 19 },
];

const ROUTES = [
  {
    icon: Plane,
    mode: "By air",
    body: "Udaipur Airport (UDR), 65 km — about 1.5 hours by taxi.",
  },
  {
    icon: TrainFront,
    mode: "By train",
    body: "Nathdwara station is close by. Also Mavli Junction (30 km) or Udaipur City (48 km).",
  },
  {
    icon: Bus,
    mode: "By road",
    body: "On NH-48. Udaipur 48 km (1 hr), Ajmer 105 km, Jaipur 285 km. Buses all day.",
  },
];

const SEASONS = [
  {
    season: "October – March",
    verdict: "Best time to visit",
    body: "10°C – 27°C. Best weather and festival season — book early.",
  },
  {
    season: "July – September",
    verdict: "Green and quiet",
    body: "Green hills, small crowds. Carry an umbrella.",
  },
  {
    season: "April – June",
    verdict: "Hot but least crowded",
    body: "Above 38°C. Go for Mangla and evening darshan, rest in an AC room midday.",
  },
];

const FESTIVALS = [
  "Janmashtami — the biggest celebration of the year at Shrinathji",
  "Annakut / Govardhan Puja — a mountain of food offered to the deity, days after Diwali",
  "Holi and Phag Mahotsav — weeks of colour and bhajans through Phalgun",
  "Sharad Purnima, Diwali and Nutan Varsh — full temple town celebrations",
];

const PAGE_FAQS = [
  {
    q: "What are the Shrinathji darshan timings in Nathdwara?",
    a: "Shrinathji has eight darshans a day — Mangla, Shringar, Gwal, Rajbhog, Uthapan, Bhog, Aarti and Shayan — starting around 5:30 AM and ending around 7:00 PM. The exact slots change with the season and during festivals, so always confirm the timing for the day of your visit.",
  },
  {
    q: "How do I reach Nathdwara?",
    a: "The nearest airport is Udaipur (about 65 km, 1.5 hours by taxi). Nathdwara has its own railway station, with Mavli Junction (30 km) and Udaipur City (48 km) as alternatives. By road, Nathdwara is on NH-48, about 48 km from Udaipur and 285 km from Jaipur.",
  },
  {
    q: "How far is Nathdwara from Udaipur?",
    a: "Nathdwara is about 48 km from Udaipur — roughly an hour by car on NH-48. Many travellers do Udaipur as a day trip from Nathdwara, or stop at Nathdwara on the way to Kumbhalgarh.",
  },
  {
    q: "What is the best time to visit Nathdwara?",
    a: "October to March has the most pleasant weather and the biggest festivals. April to June is hot but far less crowded, and the monsoon months are green and quiet.",
  },
  {
    q: "How many days are enough for Nathdwara?",
    a: "One night is enough for darshan itself. Two nights lets you attend Mangla darshan, see the Statue of Belief, and fit in Haldighati, Eklingji or Kumbhalgarh Fort without rushing.",
  },
  {
    q: "Where should I stay in Nathdwara?",
    a: "Staying inside the temple town, within walking distance of Shrinathji Temple, saves you a taxi for every darshan — especially the pre-dawn Mangla darshan. Shri Radha Villa Stay is an 8 minute walk from the temple with AC rooms, attached bathrooms and free parking.",
  },
];

export default async function NathdwaraGuidePage() {
  const [brand, contact] = await Promise.all([getBrand(), getContact()]);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    image: `${SITE_URL}/images/temple.jpg`,
    inLanguage: "en-IN",
    datePublished: PUBLISHED,
    dateModified: UPDATED,
    mainEntityOfPage: absoluteUrl("/nathdwara-guide"),
    author: { "@type": "Organization", name: brand.name, url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#organization` },
    about: {
      "@type": "Place",
      name: "Nathdwara",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Nathdwara",
        addressRegion: "Rajasthan",
        addressCountry: "IN",
      },
    },
  };

  return (
    <>
      <Schema data={articleSchema} />
      <Schema data={faqSchema(PAGE_FAQS)} />
      <Schema
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Nathdwara Travel Guide", path: "/nathdwara-guide" },
        ])}
      />

      {/* ── hero ── */}
      <section className="bg-cream-gradient py-5 sm:py-14 md:py-20">
        <div className="container grid items-center gap-10 lg:grid-cols-2">
          <Reveal className="flex flex-col items-center gap-4 text-center">
            <Eyebrow>Travel Guide</Eyebrow>
            <h1 className="font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
              <span className="text-ink">Nathdwara</span> Travel Guide
            </h1>
            <p className="max-w-xl text-lg font-semibold leading-8 text-ink/85">
              Darshan timings, how to reach, what to see and where to stay.
            </p>
            <p className="text-sm text-ink/60">
              By the {brand.name} family in Nathdwara. Updated{" "}
              <time dateTime={UPDATED}>
                {new Date(`${UPDATED}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </time>
              .
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-gold/30 shadow-card">
              <Image
                src="/images/temple.jpg"
                alt="Nathdwara temple town in Rajasthan"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover"
              />
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ── darshan timings ── */}
      <section className="bg-cream py-5 sm:py-14 md:py-20">
        <div className="container">
          <SectionHeading
            eyebrow="Shrinathji Temple"
            title="Darshan Timings"
            highlight="Darshan"
            subtitle="Eight short darshans a day. The temple closes in between."
          />

          <div className="mx-auto mt-10 max-w-5xl sm:mt-14">
            <DarshanDay darshans={DARSHAN} />
          </div>

          <p className="mx-auto mt-4 max-w-3xl text-center text-sm font-medium text-ink/80">
            Timings change with season and festivals. Staying with us? We will tell you the next day&apos;s slots.
          </p>
        </div>
      </section>

      {/* ── how to reach ── */}
      <section className="bg-cream-alt py-5 sm:py-14 md:py-20">
        <div className="container">
          <SectionHeading
            eyebrow="Getting There"
            title="How to Reach Nathdwara"
            highlight="Reach"
          />
          <div className="mt-5 sm:mt-12 grid gap-6 md:grid-cols-3">
            {ROUTES.map((r) => (
              <Reveal
                key={r.mode}
                className="rounded-2xl border border-gold/30 bg-cream-light p-6 shadow-soft"
              >
                <r.icon className="h-7 w-7 text-ink" />
                <h3 className="mt-4 font-sans text-lg font-bold text-ink">
                  {r.mode}
                </h3>
                <p className="mt-1.5 font-medium leading-relaxed text-ink/85">{r.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── best time to visit ── */}
      <section className="bg-cream py-5 sm:py-14 md:py-20">
        <div className="container">
          <SectionHeading
            eyebrow="When to Go"
            title="Best Time to Visit Nathdwara"
            highlight="Best"
          />
          <div className="mt-5 sm:mt-12 grid gap-6 md:grid-cols-3">
            {SEASONS.map((s) => (
              <Reveal
                key={s.season}
                className="rounded-2xl border border-gold/30 bg-cream-light p-6 shadow-soft"
              >
                <Sun className="h-7 w-7 text-gold-dark" />
                <h3 className="mt-4 font-sans text-lg font-bold text-ink">
                  {s.season}
                </h3>
                <p className="mt-0.5 text-sm font-bold uppercase tracking-wide text-ink">
                  {s.verdict}
                </p>
                <p className="mt-2 font-medium leading-relaxed text-ink/85">{s.body}</p>
              </Reveal>
            ))}
          </div>

          <div className="mx-auto mt-5 sm:mt-10 max-w-3xl rounded-2xl border border-gold/30 bg-cream-light p-6 shadow-soft">
            <h3 className="font-sans text-lg font-bold text-ink">
              Festivals worth planning around
            </h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 font-medium leading-relaxed text-ink/85">
              {FESTIVALS.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── places to visit ── */}
      <section className="bg-cream-alt py-5 sm:py-14 md:py-20">
        <div className="container">
          <SectionHeading
            eyebrow="Sightseeing"
            title="Places to Visit In and Around Nathdwara"
            highlight="Visit"
            subtitle="Easy half-day or day trips from the temple."
          />
          <div className="mt-5 sm:mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {attractions.map((a) => (
              <Reveal
                key={a.name}
                className="flex flex-col overflow-hidden rounded-2xl border border-gold/30 bg-cream-light shadow-card"
              >
                <figure className="relative aspect-[4/3]">
                  <Image
                    src={a.image}
                    alt={a.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover"
                  />
                </figure>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-[1.4rem] font-bold text-ink">
                    {a.name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-gold-dark">
                    {a.byCar} · {a.byBike} by road
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/80">
                    {a.blurb}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-center">
            <Link
              href="/attractions"
              className="font-medium text-ink underline underline-offset-4 hover:text-gold-dark"
            >
              See all nearby attractions with travel times →
            </Link>
          </p>
          <p className="mt-6 text-center text-xs leading-5 text-ink/75">
            Photo credits: <a href="https://commons.wikimedia.org/wiki/File:Gateway_To_Temple,_Nathdwara.jpg" className="underline" target="_blank" rel="noopener noreferrer">Shrinathji entrance — Papertree, public domain</a>;{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Statue_of_Belief.jpg" className="underline" target="_blank" rel="noopener noreferrer">Statue of Belief — WikiAnchor10</a>,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>;{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Entry_to_Haldi_Ghati_(2).jpg" className="underline" target="_blank" rel="noopener noreferrer">Haldighati — Hemant Shesh</a>,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/" className="underline" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>;{' '}
            <a href="https://commons.wikimedia.org/wiki/File:EklingJi_Temple.jpg" className="underline" target="_blank" rel="noopener noreferrer">Eklingji — Karora23</a>,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>;{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Lake_Pichola,_Udaipur.jpg" className="underline" target="_blank" rel="noopener noreferrer">Udaipur — Clément Bardot</a>,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>. Images resized and cropped for display.
          </p>
        </div>
      </section>

      {/* ── where to stay ── */}
      <section className="bg-cream py-5 sm:py-14 md:py-20">
        <div className="container grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-gold/30 shadow-card">
              <Image
                src="/images/rooms/makhan-chor/01.webp"
                alt={`Guest room at ${brand.name}, a home stay near Shrinathji Temple in Nathdwara`}
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 50vw"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover"
              />
            </figure>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-4">
            <Eyebrow>Where to Stay</Eyebrow>
            <h2 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
              Stay Within Walking Distance of the Temple
            </h2>
            <p className="text-lg font-medium leading-8 text-ink/85">
              {brand.name} is an{" "}
              <strong className="font-bold text-ink">8 minute walk</strong> from
              Shrinathji Temple. AC &amp; non-AC rooms, hot water, WiFi and parking.
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Button asChild variant="primary" size="lg">
                <Link href="/stay-near-shrinathji-temple">
                  See Our Stay Near the Temple
                </Link>
              </Button>
              <Button asChild variant="gold" size="lg">
                <a
                  href={contact.links.whatsappPrimary}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp Us
                </a>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="bg-cream-alt py-5 sm:py-14 md:py-20">
        <div className="container">
          <SectionHeading
            eyebrow="Common Questions"
            title="Nathdwara Trip FAQs"
            highlight="FAQs"
          />
          <FaqAccordion faqs={PAGE_FAQS} />
        </div>
      </section>
    </>
  );
}
