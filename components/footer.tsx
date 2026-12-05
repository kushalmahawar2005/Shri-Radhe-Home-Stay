import Link from "next/link";
import { Facebook, Instagram, MessageCircle, Phone, MapPin } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { getBrand, getContact, getRooms } from "@/lib/content-store";
import { Logo } from "@/components/logo";
import { LotusPond } from "@/components/home/ornaments";

/**
 * Keyword landing pages. They are not in the top nav (it would crowd), so
 * the footer is what gives them a site-wide internal link.
 */
const GUIDE_LINKS = [
  { label: "Stay Near Shrinathji Temple", href: "/stay-near-shrinathji-temple" },
  { label: "Nathdwara Travel Guide", href: "/nathdwara-guide" },
];

export async function Footer() {
  const [brand, contact, rooms] = await Promise.all([
    getBrand(),
    getContact(),
    getRooms(),
  ]);
  const { address, phones, links } = contact;
  const { nav } = siteConfig;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-emerald-dark text-cream/80">
      <div className="container grid gap-10 pb-12 pt-16 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1.25fr] lg:gap-12">
        {/* brand */}
        <div>
          <Logo
            invert
            name={brand.name}
            shortName={brand.shortName}
            logo={brand.logo}
          />
          <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-cream/80">
            {brand.tagline}. A peaceful villa near Shrinathji Temple,
            Nathdwara.
          </p>
        </div>

        {/* quick links */}
        <nav aria-label="Quick links">
          <h3 className="font-serif text-[1.4rem] font-semibold leading-none text-cream-light">
            Quick Links
          </h3>
          <ul className="mt-5 space-y-2.5 text-[0.95rem]">
            {[...nav, ...GUIDE_LINKS].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-gold-light"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* rooms */}
        <nav aria-label="Our rooms">
          <h3 className="font-serif text-[1.4rem] font-semibold leading-none text-cream-light">
            Our Rooms
          </h3>
          <ul className="mt-5 space-y-2.5 text-[0.95rem]">
            {rooms.map((room) => (
              <li key={room.slug}>
                <Link
                  href={`/rooms/${room.slug}`}
                  className="transition-colors hover:text-gold-light"
                >
                  {room.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* contact + social */}
        <div>
          <h3 className="font-serif text-[1.4rem] font-semibold leading-none text-cream-light">
            Contact Us
          </h3>
          <ul className="mt-5 space-y-3 text-[0.95rem]">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
              <span>{address.full}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-gold-light" />
              <a href={phones.telPrimary} className="hover:text-gold-light">
                {phones.primary}
              </a>
              <span aria-hidden="true">·</span>
              <a href={phones.telSecondary} className="hover:text-gold-light">
                {phones.secondary}
              </a>
            </li>
          </ul>

          <h3 className="mt-7 font-serif text-[1.15rem] font-semibold leading-none text-cream-light">
            Follow Us
          </h3>
          <div className="-ml-2 mt-3 flex gap-1">
            <a
              href={links.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center text-cream-light transition-colors hover:text-gold-light"
            >
              <Facebook className="h-6 w-6" />
            </a>
            <a
              href={links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center text-cream-light transition-colors hover:text-gold-light"
            >
              <Instagram className="h-6 w-6" />
            </a>
            <a
              href={links.whatsappPrimary}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="flex h-9 w-9 items-center justify-center text-cream-light transition-colors hover:text-gold-light"
            >
              <MessageCircle className="h-6 w-6" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-[0.8rem] text-cream/70 sm:flex-row">
          <p>
            © {year} {brand.name}. All rights reserved.
          </p>
          <p>
            Made with devotion in Nathdwara · {links.instagramHandle}
          </p>
        </div>
      </div>

      {/* A painted lotus pond (kamal talai) closes the page, edge to edge. Colours
          lifted a little so the pale petals don't wash out on the dark maroon. */}
      <LotusPond className="-mb-px block [filter:saturate(1.3)_contrast(1.08)]" />
    </footer>
  );
}
