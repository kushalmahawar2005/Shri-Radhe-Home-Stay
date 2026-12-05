import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingForm } from "@/components/booking-form";
import { siteConfig } from "@/lib/site-config";
import { breadcrumbSchema } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import {
  getRooms,
  getBlockedRanges,
  getBrand,
  getContact,
} from "@/lib/content-store";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Book a Room in Nathdwara",
  description:
    "Book your room at Shri Radha Villa Stay, Nathdwara. Pick dates and guests, pay a small advance and get instant confirmation, or book on WhatsApp.",
  keywords: [
    "Nathdwara hotel booking online",
    "book room near Shrinathji Temple",
    "Nathdwara room booking",
    "online booking home stay Nathdwara",
  ],
  alternates: { canonical: "/booking/" },
};

export default async function BookingPage() {
  const [rooms, blockedRanges, brand, contact] = await Promise.all([
    getRooms(),
    getBlockedRanges(),
    getBrand(),
    getContact(),
  ]);
  return (
    <>
      <Schema
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Book Your Stay", path: "/booking" },
        ])}
      />

      <section className="bg-cream pb-16 pt-6 sm:pt-8 lg:pb-20">
        <div className="container">
          <header className="mx-auto mb-6 max-w-2xl text-center">
            <h1 className="font-serif text-[2.2rem] font-semibold leading-[1.05] text-ink sm:text-[2.8rem]">Book your stay</h1>
            <p className="mt-1.5 text-base text-ink/75">
              Four quick steps. Pay at the villa, or pay ₹{siteConfig.advanceAmount} now to confirm instantly.
            </p>
          </header>
          {/* The form reads the URL, so it renders in the browser. Hold its space
              meanwhile so the footer does not jump up and back down. */}
          <Suspense fallback={<div className="min-h-[110svh] lg:min-h-[1150px]" />}>
            <BookingForm
              rooms={rooms}
              blockedRanges={blockedRanges}
              brandName={brand.name}
              whatsappNumber={contact.phones.e164Primary.replace("+", "")}
            />
          </Suspense>
        </div>
      </section>
    </>
  );
}
