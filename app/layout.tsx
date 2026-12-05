import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Figtree, Mukta } from "next/font/google";
import { siteConfig } from "@/lib/site-config";
import { getBrand, getContact, getRooms } from "@/lib/content-store";
import { ALL_KEYWORDS } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  // No italic files: the site no longer sets serif text in italic, and each
  // style doubles the downloads that compete with the first photo.
  style: ["normal"],
  variable: "--font-cormorant",
  display: "swap",
});

// UI and body text. Figtree has no Devanagari, so Mukta stays loaded as the
// Hindi fallback in the `font-sans` stack.
const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

const mukta = Mukta({
  subsets: ["latin", "devanagari"],
  // 300 is never used on the site; each weight is a separate font download.
  weight: ["400", "500", "600", "700"],
  variable: "--font-mukta",
  display: "swap",
  // Only Hindi text falls back to Mukta, and there is little of it: fetch it
  // when a page needs it instead of preloading it on every page.
  preload: false,
});

/**
 * Site-wide metadata, built from the business name and description saved in
 * the admin panel (falling back to lib/site-config), so a rename there also
 * renames every page title.
 */
export async function generateMetadata(): Promise<Metadata> {
  const [brand, rooms, contact] = await Promise.all([getBrand(), getRooms(), getContact()]);
  /** Brand first (people search the name), then the main phrase; fits Google's ~60 characters. */
  const DEFAULT_TITLE = `${brand.name} | Homestay near Shrinathji, Nathdwara`;
  const from = rooms
    .map((r) => Number(String(r.priceNight).replace(/[^\d]/g, "")))
    .filter((n) => n > 0)
    .sort((a, b) => a - b)[0];
  /** Built from live room data so it never goes stale; kept under ~155 characters. */
  const DESCRIPTION = [
    `Homestay in Nathdwara, an 8 minute walk from Shrinathji Temple.`,
    `${rooms.length} clean rooms${from ? ` from ₹${from.toLocaleString("en-IN")}` : ""}, hot water, Wi-Fi, parking.`,
    contact.phones.primary ? `Call ${contact.phones.primary}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const OG_IMAGE = { url: "/images/villa-exterior-og.jpg", width: 1200, height: 630, alt: `${brand.name}, a red Rajasthani haveli-style villa in Nathdwara` };
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: DEFAULT_TITLE,
      // Page titles already carry "Nathdwara"; keep the suffix short so Google
      // does not truncate the keyword out of the SERP.
      template: `%s | ${brand.name}`,
    },
    description: DESCRIPTION,
    keywords: ALL_KEYWORDS,
    authors: [{ name: brand.name }],
    creator: brand.name,
    publisher: brand.name,
    applicationName: brand.name,
    category: "Travel & Accommodation",
    alternates: { canonical: "/" },
    // Phone numbers are already real links; stop iOS from re-styling them.
    formatDetection: { telephone: false, address: false, email: false },
    verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : undefined,
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: siteConfig.url,
      siteName: brand.name,
      title: DEFAULT_TITLE,
      description: DESCRIPTION,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: DEFAULT_TITLE,
      description: DESCRIPTION,
      images: [OG_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.png", type: "image/png", sizes: "64x64" },
        { url: "/favicon.ico", type: "image/x-icon", sizes: "64x64" },
      ],
      apple: "/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#6E1F22",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${figtree.variable} ${mukta.variable}`}>
      <body>
        {children}
        <JsonLd />
      </body>
    </html>
  );
}
