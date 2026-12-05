import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { getGallery, getContact, getRooms } from "@/lib/content-store";
import { breadcrumbSchema } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { InvitationBand } from "@/components/heritage";
import { GalleryGrid } from "@/components/gallery-grid";
import { siteConfig } from "@/lib/site-config";

export const revalidate = 3600;

/** "A, B and C" */
function listNames(names: string[]) {
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0] ?? "";
}

// Built from the live rooms, so a renamed, added or hidden room is reflected.
export async function generateMetadata(): Promise<Metadata> {
  const rooms = await getRooms();
  return {
    title: `Room Photos — All ${rooms.length} Rooms`,
    description: `Real photos of all ${rooms.length} AC & non-AC rooms at Shri Radha Villa Stay, Nathdwara — ${listNames(rooms.map((r) => r.name))}. See exactly what you are booking.`,
    keywords: [
      "Nathdwara hotel photos",
      "home stay Nathdwara room images",
      "Nathdwara room photos",
    ],
    alternates: { canonical: "/gallery/" },
  };
}

export default async function GalleryPage() {
  const [images, contact, rooms] = await Promise.all([getGallery(), getContact(), getRooms()]);
  return (
    <>
      <Schema
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
        ])}
      />

      <section className="bg-cream pb-16 pt-6 sm:pt-8 lg:pb-20">
        <div className="container">
          <header className="mx-auto max-w-2xl text-center">
            <h1 className="font-serif text-[2.2rem] font-semibold leading-[1.05] text-ink sm:text-[2.8rem]">Room photos</h1>
            <p className="mt-1.5 text-base text-ink/75">
              Real photos of all {rooms.length} rooms, taken at the villa. {images.length} photos in all.
            </p>
          </header>
          <GalleryGrid
            images={images}
            rooms={rooms.map((r) => ({
              name: r.name,
              slug: r.slug,
              priceNight: r.priceNight,
              guests: r.guests,
              ac: r.features.some((f) => f.trim().toLowerCase() === "ac"),
            }))}
          />
        </div>
      </section>

      {/* capture moments CTA */}
      <section className="bg-cream-alt py-10 sm:py-14 md:py-16">
        <div className="container">
          <InvitationBand
            title="Liked a room? Hold your dates."
            text={`Send your dates on WhatsApp, or book online with a ₹${siteConfig.advanceAmount} advance.`}
            actions={
              <>
                <Button asChild variant="white">
                  <Link href="/booking">Book your stay</Link>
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
