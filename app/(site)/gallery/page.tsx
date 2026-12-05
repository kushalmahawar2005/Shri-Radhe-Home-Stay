import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { getGallery, getContact, getRooms } from "@/lib/content-store";
import { breadcrumbSchema } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { InvitationBand } from "@/components/heritage";
import { GalleryGrid } from "@/components/gallery-grid";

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

      <section className="bg-cream pb-10 pt-6 sm:pt-10 md:pb-16">
        <div className="container">
          {/* No visible page title: the room names lead. Kept for search engines and screen readers. */}
          <h1 className="sr-only">Room photos of all {rooms.length} rooms at Shri Radha Villa Stay</h1>
          <GalleryGrid images={images} />
        </div>
      </section>

      {/* capture moments CTA */}
      <section className="bg-cream-alt py-10 sm:py-14 md:py-16">
        <div className="container">
          <InvitationBand
            title="Capture Memories, Cherish Moments"
            text="Experience peace, devotion and comfort at Shri Radha Villa Stay."
            actions={
              <>
                <Button asChild variant="white">
                  <Link href="/booking">Book Your Stay</Link>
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
