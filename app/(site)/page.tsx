import { HomeHero } from "@/components/home/home-hero";
import { Welcome } from "@/components/home/welcome";
import { Comforts } from "@/components/home/comforts";
import { HomeRooms } from "@/components/home/home-rooms";
import { Nathdwara } from "@/components/home/nathdwara";
import { GuestWords } from "@/components/home/guest-words";
import { ClosingCta, FindUs } from "@/components/home/closing";
import { MobileBookingBar } from "@/components/home/mobile-bar";
import { DarshanWalk } from "@/components/home/darshan-walk";
import { HomeStyles } from "@/components/home/home-styles";
import { HomeHeading } from "@/components/home/home-heading";
import { SeoIntro } from "@/components/seo-intro";
import { FaqAccordion } from "@/components/faq-accordion";
import { Schema } from "@/components/json-ld";
import { faqSchema, priceNumber } from "@/lib/seo";
import { getRooms, getTestimonials, getFaqs, getContact, getBrand } from "@/lib/content-store";

// Rendered on the server with rooms from the DB; refreshed hourly and
// on-demand whenever the admin saves a room.
export const revalidate = 3600;

/** Section backgrounds, so torn-paper edges can match their neighbours. */
const CREAM_LIGHT = "#FBF6EA";
const CREAM_ALT = "#EFE6D0";

export default async function HomePage() {
  const [rooms, testimonials, faqs, contact, brand] = await Promise.all([
    getRooms(),
    getTestimonials(),
    getFaqs(),
    getContact(),
    getBrand(),
  ]);

  // Quote the real lowest nightly rate rather than a number baked into copy.
  const fromRate = rooms.length
    ? rooms.reduce((min, r) =>
        Number(priceNumber(r.priceNight)) < Number(priceNumber(min.priceNight)) ? r : min
      ).priceNight
    : null;

  return (
    <>
      {/* The FAQ section below is visible on this page, so the rich result
          is eligible here. */}
      {faqs.length ? <Schema data={faqSchema(faqs)} /> : null}

      <HomeStyles />
      <HomeHero fromRate={fromRate} roomCount={rooms.length} />
      <Welcome />
      <DarshanWalk />
      <Comforts above={CREAM_ALT} below={CREAM_LIGHT} />
      <HomeRooms rooms={rooms} />
      <Nathdwara />
      <GuestWords items={testimonials} />
      <SeoIntro />

      {faqs.length ? (
        <section aria-labelledby="faq-heading" className="bg-cream py-16 sm:py-24">
          <div className="container">
            <HomeHeading id="faq-heading" hindi="प्रश्न" title="Before you book" />
            <div className="mt-10">
              <FaqAccordion faqs={faqs} />
            </div>
          </div>
        </section>
      ) : null}

      <FindUs brandName={brand.name} contact={contact} />
      <ClosingCta contact={contact} above={CREAM_LIGHT} />
      <MobileBookingBar whatsappHref={contact.links.whatsappPrimary} telHref={contact.phones.telPrimary} />
    </>
  );
}
