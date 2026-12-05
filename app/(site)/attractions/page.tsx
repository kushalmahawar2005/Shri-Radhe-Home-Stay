import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import { getContact } from "@/lib/content-store";
import { attractions } from "@/lib/site-config";
import { breadcrumbSchema, SITE_URL } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { InvitationBand } from "@/components/heritage";
import { AttractionsList } from "@/components/attractions-list";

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

      <section className="bg-cream pb-16 pt-6 sm:pt-8 lg:pb-20">
        <div className="container">
          <AttractionsList
            header={
              <header className="max-w-2xl">
                <h1 className="font-serif text-[2.2rem] font-semibold leading-[1.05] text-ink sm:text-[2.8rem]">
                  Places to visit near Nathdwara
                </h1>
                <p className="mt-1.5 text-base text-ink/75">
                  Temples, forts and day trips, nearest first. Distances are from the villa.
                </p>
              </header>
            }
          />
          <p className="mt-8 text-xs leading-5 text-ink/55">
            Photo credits: <a href="https://commons.wikimedia.org/wiki/File:Gateway_To_Temple,_Nathdwara.jpg" className="underline decoration-ink/25 underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer">Shrinathji entrance — Papertree, public domain</a>;{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Statue_of_Belief.jpg" className="underline decoration-ink/25 underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer">Statue of Belief — WikiAnchor10</a>,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline decoration-ink/25 underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>;{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Entry_to_Haldi_Ghati_(2).jpg" className="underline decoration-ink/25 underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer">Haldighati — Hemant Shesh</a>,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/" className="underline decoration-ink/25 underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>;{' '}
            <a href="https://commons.wikimedia.org/wiki/File:EklingJi_Temple.jpg" className="underline decoration-ink/25 underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer">Eklingji — Karora23</a>,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline decoration-ink/25 underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>;{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Lake_Pichola,_Udaipur.jpg" className="underline decoration-ink/25 underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer">Udaipur — Clément Bardot</a>,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline decoration-ink/25 underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>. Images resized and cropped for display.
          </p>
        </div>
      </section>

      {/* Taxis are the next question once a guest has picked a place. */}
      <section className="bg-cream-alt py-10 sm:py-14 md:py-16">
        <div className="container">
          <InvitationBand
            title="Need a taxi for the day?"
            text="We arrange taxis to Haldighati, Kumbhalgarh, Eklingji and Udaipur. Tell us your plan on WhatsApp."
            actions={
              <>
                <Button asChild variant="gold">
                  <a href={contact.links.whatsappPrimary} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" /> WhatsApp us
                  </a>
                </Button>
                <Button asChild variant="white">
                  <a href={contact.phones.telPrimary}>
                    <Phone className="h-4 w-4" /> Call us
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
