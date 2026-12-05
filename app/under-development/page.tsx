import type { Metadata } from "next";
import { Lotus } from "@/components/decor";
import { getBrand, getContact } from "@/lib/content-store";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand();
  return {
    title: { absolute: `${brand.name} — Coming Soon` },
    robots: { index: false, follow: false },
  };
}

// Name and phone numbers come from the admin panel, like the rest of the site.
export default async function UnderDevelopment() {
  const [brand, contact] = await Promise.all([getBrand(), getContact()]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream-gradient px-6 text-center">
      <Lotus className="h-12 w-20 text-gold" />
      <h1 className="mt-4 font-serif text-4xl font-bold text-emerald sm:text-5xl">
        {brand.name}
      </h1>
      <p className="mt-3 font-serif text-2xl text-ink">
        Our website is under development
      </p>
      <p className="mt-2 max-w-md text-ink/80">
        We&apos;re putting the finishing touches on our new site. For bookings
        near Shrinathji Temple, Nathdwara, please call or WhatsApp us.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a
          href={contact.phones.telPrimary}
          className="rounded-full bg-emerald px-6 py-3 font-medium text-white"
        >
          Call {contact.phones.primary}
        </a>
        <a
          href={contact.links.whatsappPrimary}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-emerald px-6 py-3 font-medium text-emerald"
        >
          WhatsApp
        </a>
      </div>
    </main>
  );
}
