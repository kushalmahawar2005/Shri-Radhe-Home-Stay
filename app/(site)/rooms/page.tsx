import type { Metadata } from "next";
import Image from "next/image";
import { getRooms, getContact, getBrand } from "@/lib/content-store";
import { breadcrumbSchema } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { Facilities } from "@/components/facilities";
import { HomeRooms } from "@/components/home/home-rooms";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const rooms = await getRooms();
  return {
    title: "AC & Non-AC Rooms in Nathdwara Near Shrinathji Temple",
    description:
      `${rooms.length} AC and non-AC rooms at Shri Radha Villa Stay, Nathdwara — attached bathrooms with geyser, free tea & coffee, 24x7 hot water, free WiFi and free parking, an 8 minute walk from Shrinathji Temple. See per-night rates and book direct.`,
    keywords: [
      "AC rooms in Nathdwara",
      "rooms near Shrinathji Temple",
      "family room Nathdwara",
      "non AC rooms Nathdwara",
      "Nathdwara room booking",
      "budget rooms Nathdwara",
    ],
    alternates: { canonical: "/rooms/" },
  };
}

export default async function RoomsPage() {
  const [rooms, contact, brand] = await Promise.all([getRooms(), getContact(), getBrand()]);
  return (
    <>
      <Schema
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Rooms", path: "/rooms" },
        ])}
      />

      {/* The same room list as the home page: filters, cards and the "included" panel. */}
      <HomeRooms
        page
        rooms={rooms}
        whatsappHref={contact.links.whatsappPrimary}
        telHref={contact.phones.telPrimary}
        walkTime={brand.templeWalkTime}
      />

      {/* Facilities over the villa at dusk: the photo in full colour, darkened a
          little, with the list on a white panel so it stays easy to read. */}
      <section className="relative isolate overflow-hidden py-16 lg:py-24">
        <Image
          src="/images/hero/villa-twilight.webp"
          alt=""
          fill
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-[#1A0D0B]/55" aria-hidden="true" />
        <div className="container">
          <Facilities onPhoto />
        </div>
      </section>
    </>
  );
}
