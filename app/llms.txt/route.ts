import { getBrand, getContact, getFaqs, getRooms } from "@/lib/content-store";
import { absoluteUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

// Rebuilt hourly from the same data as the site, so prices and rooms stay current.
export const revalidate = 3600;

/**
 * /llms.txt: a plain summary of the business for AI answer engines
 * (ChatGPT, Perplexity, Google AI Overviews), following llmstxt.org.
 */
export async function GET() {
  const [brand, contact, rooms, faqs] = await Promise.all([getBrand(), getContact(), getRooms(), getFaqs()]);
  const { address, phones } = contact;

  const lines = [
    `# ${brand.name}`,
    "",
    `> Family-run homestay in Nathdwara, Rajasthan, about 1.2 km (${brand.templeWalkTime}) from Shrinathji Temple. ${rooms.length} rooms with attached bathrooms, hot water, Wi-Fi and parking. Book direct by phone or WhatsApp.`,
    "",
    "## Key facts",
    `- Address: ${address.full}`,
    `- Phone / WhatsApp: ${[phones.primary, phones.secondary].filter(Boolean).join(", ")}`,
    `- Check-in ${siteConfig.checkInTime}, check-out ${siteConfig.checkOutTime}`,
    `- Distance to Shrinathji Temple: ${brand.templeWalkTime}`,
    "- Languages: Hindi, English",
    "",
    "## Rooms and prices (per night)",
    ...rooms.map((r) => `- [${r.name}](${absoluteUrl(`/rooms/${r.slug}`)}): ${r.priceNight}, ${r.guests}${r.bed ? `, ${r.bed}` : ""}`),
    "",
    "## Pages",
    `- [Home](${absoluteUrl("/")})`,
    `- [All rooms and prices](${absoluteUrl("/rooms")})`,
    `- [Stay near Shrinathji Temple](${absoluteUrl("/stay-near-shrinathji-temple")})`,
    `- [Nathdwara guide: darshan timings and how to reach](${absoluteUrl("/nathdwara-guide")})`,
    `- [Places to visit near Nathdwara](${absoluteUrl("/attractions")})`,
    `- [Photos](${absoluteUrl("/gallery")})`,
    `- [Book a room](${absoluteUrl("/booking")})`,
    `- [Contact and location](${absoluteUrl("/contact")})`,
    "",
    "## Common questions",
    ...faqs.slice(0, 10).flatMap((f) => [`### ${f.q}`, f.a, ""]),
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
