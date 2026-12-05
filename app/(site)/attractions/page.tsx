import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { getContact } from "@/lib/content-store";
import { attractions } from "@/lib/site-config";
import { breadcrumbSchema, SITE_URL } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { InvitationBand } from "@/components/heritage";
import { AttractionsList } from "@/components/attractions-list";
import { HeroArt } from "@/components/hero-art";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Places to Visit in Nathdwara & Nearby",
  description:
    "Tourist places near Nathdwara with real distances and travel times — Shrinathji Temple (8 min walk), Statue of Belief, Haldighati, Kumbhalgarh Fort, Eklingji Temple and Udaipur.",
  keywords: [
    "places to visit in Nathdwara",
    "Nathdwara tourist places",
    "Statue of Belief Nathdwara distance",
    "Haldighati from Nathdwara",
    "Kumbhalgarh Fort from Nathdwara",
    "Nathdwara sightseeing",
  ],
  alternates: { canonical: "/attractions/" },
};

export default async function AttractionsPage() {
  const contact = await getContact();
  // An ItemList of TouristAttraction entities — this is what lets Google
  // surface the page for "places to visit in Nathdwara" style queries.
  const attractionsSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Places to visit near Nathdwara",
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: attractions.length,
    itemListElement: attractions.map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "TouristAttraction",
        name: a.name,
        description: a.blurb,
        image: `${SITE_URL}${a.image}`,
        url: a.mapUrl,
        touristType: "Pilgrims and heritage travellers",
        address: {
          "@type": "PostalAddress",
          addressRegion: "Rajasthan",
          addressCountry: "IN",
        },
      },
    })),
  };

  return (
    <>
      <Schema data={attractionsSchema} />
      <Schema
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Nearby Attractions", path: "/attractions" },
        ])}
      />

      <section className="relative bg-cream-gradient pb-3 pt-5 sm:pb-6 sm:pt-10 md:pt-12">
        {/* The temple town on the left, the Mewar countryside on the right.
            Wide screens show them in the list's bottom corners instead. */}
        <HeroArt
          className="z-10 hidden lg:block min-[1440px]:hidden"
          left={{ src: "/images/illustrations/places-temple.webp", width: 586, height: 600, className: "bottom-0 left-0 h-40 w-auto xl:-bottom-16 xl:h-56" }}
          right={{ src: "/images/illustrations/places-horse.webp", width: 565, height: 600, className: "bottom-0 right-0 h-40 w-auto xl:-bottom-16 xl:h-56" }}
        />
        <div className="container text-center">
          <h1 className="font-serif text-[2.5rem] font-bold leading-[1.05] tracking-[-0.01em] text-emerald sm:text-[3.25rem] lg:text-[3.75rem]">Places to Visit</h1>
          <p className="mt-2 text-base leading-6 text-ink/75 sm:mt-3 sm:text-lg">Temples, heritage and day trips near Nathdwara.</p>
        </div>
      </section>

      <section className="relative bg-cream pb-10 pt-1 sm:pb-14 sm:pt-4 md:pb-20">
        {/* Bottom corners, in the space beside the list: as wide as that space
            (up to 300px), so they never cover the cards or the photo credits. */}
        <HeroArt
          className="hidden min-[1440px]:block"
          left={{ src: "/images/illustrations/places-temple.webp", width: 586, height: 600, className: "bottom-4 left-0 h-auto w-[calc((100vw_-_1220px)/2)] max-w-[300px]", sizes: "300px" }}
          right={{ src: "/images/illustrations/places-horse.webp", width: 565, height: 600, className: "bottom-4 right-0 h-auto w-[calc((100vw_-_1220px)/2)] max-w-[300px]", sizes: "300px" }}
        />
        <div className="container">
          <AttractionsList />
          <p className="mt-5 text-xs leading-5 text-ink/75">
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

      {/* trip-planning CTA */}
      <section className="bg-cream-alt py-10 sm:py-14 md:py-16">
        <div className="container">
          <InvitationBand
            title="Make your stay even more memorable"
            text="We'll be happy to help you plan darshan, local taxis and nearby sightseeing."
            actions={
              <>
                <Button asChild variant="white">
                  <Link href="/booking">Plan Your Trip</Link>
                </Button>
                <Button asChild variant="gold">
                  <a href={contact.links.whatsappPrimary} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" /> WhatsApp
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
