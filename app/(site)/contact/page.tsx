import type { Metadata } from "next";
import { Phone, MessageCircle, MapPin, Instagram, Clock, Plus, Navigation } from "lucide-react";
import { getBrand, getContact, getFaqs } from "@/lib/content-store";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { Schema } from "@/components/json-ld";
import { ContactForm } from "@/components/contact-form";

// Refreshed hourly and on-demand whenever the admin saves site content.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact & Location in Nathdwara",
  description:
    "Call or WhatsApp 8619301401 for rooms and the best price. Haldighati Road, Nathdwara, an 8 minute walk from Shrinathji Temple. Map and directions inside.",
  keywords: [
    "Nathdwara home stay contact number",
    "hotel booking number Nathdwara",
    "Shrinathji Temple nearby stay address",
  ],
  alternates: { canonical: "/contact/" },
};

export default async function ContactPage() {
  const [brand, contact, faqs] = await Promise.all([
    getBrand(),
    getContact(),
    getFaqs(),
  ]);
  const { address, phones, links } = contact;

  // The three ways guests actually reach the villa, largest first.
  const ways = [
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: phones.primary,
      note: "Fastest reply",
      href: links.whatsappPrimary,
      external: true,
    },
    {
      icon: Phone,
      label: "Call",
      value: `${phones.primary}, ${phones.secondary}`,
      note: "Reception open 24x7",
      href: phones.telPrimary,
      external: false,
    },
    {
      icon: Navigation,
      label: "Directions",
      value: "Open in Google Maps",
      note: "8 min walk to Shrinathji",
      href: links.mapsDirections,
      external: true,
    },
  ];

  return (
    <>
      {/* The Q&A below is visible on this page, so the FAQ rich result is
          eligible here (it is not emitted site-wide). */}
      {faqs.length ? <Schema data={faqSchema(faqs)} /> : null}
      <Schema
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />

      <section className="bg-cream pb-10 pt-5 sm:pb-14 sm:pt-8 lg:pb-20">
        <div className="container">
          <header className="mx-auto max-w-2xl text-center">
            <h1 className="font-serif text-[1.9rem] font-semibold leading-[1.05] text-ink sm:text-[2.8rem]">Contact us</h1>
            <p className="mt-1 text-sm text-ink/75 sm:mt-1.5 sm:text-base">Ask about rooms, dates or your Nathdwara visit. We reply in minutes.</p>
          </header>

          <div className="mt-5 grid min-w-0 gap-4 sm:mt-8 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            {/* Ways to reach us, then the address. */}
            <div className="flex min-w-0 flex-col overflow-hidden rounded-[1.25rem] border border-ink/[0.08] bg-white">
              <ul className="flex flex-1 flex-col divide-y divide-ink/[0.07]">
                {ways.map((w) => (
                  <li key={w.label} className="flex flex-1">
                    <a
                      href={w.href}
                      {...(w.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="flex w-full items-center gap-3.5 px-4 py-3 transition-colors hover:bg-[#FBF3F1] focus-visible:bg-[#FBF3F1] focus-visible:outline-none sm:px-6 sm:py-5"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald text-cream-light sm:h-11 sm:w-11">
                        <w.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs text-ink/60 sm:text-sm">{w.label}</span>
                        <span className="block truncate text-[0.95rem] font-semibold text-ink sm:text-[1.05rem]">{w.value}</span>
                      </span>
                      <span className="hidden shrink-0 text-sm text-ink/60 sm:block">{w.note}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <dl className="grid gap-3 border-t border-ink/[0.07] bg-cream/50 px-4 py-4 text-sm text-ink sm:gap-4 sm:py-5 sm:text-[0.95rem] sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-6 sm:px-6">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-ink/60" aria-hidden="true" />
                  <div>
                    <dt className="sr-only">Address</dt>
                    <dd>{address.full}</dd>
                  </div>
                </div>
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 shrink-0 text-ink/60" aria-hidden="true" />
                    <dt className="sr-only">Check-in and check-out</dt>
                    <dd className="whitespace-nowrap">Check-in 12 PM, out 10 AM</dd>
                  </div>
                  <div className="flex items-center gap-3">
                    <Instagram className="h-5 w-5 shrink-0 text-ink/60" aria-hidden="true" />
                    <dt className="sr-only">Instagram</dt>
                    <dd>
                      <a href={links.instagram} target="_blank" rel="noopener noreferrer" className="underline decoration-ink/25 underline-offset-2 hover:decoration-ink">
                        {links.instagramHandle}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Enquiry form: opens WhatsApp with the message filled in. */}
            <div className="min-w-0 rounded-[1.25rem] border border-ink/[0.08] bg-white p-4 sm:p-7">
              <h2 className="font-serif text-[1.45rem] font-semibold leading-tight text-ink sm:text-[1.75rem]">Send an enquiry</h2>
              <p className="mt-1 text-sm text-ink/65">WhatsApp opens with your message ready to send.</p>
              <ContactForm whatsappNumber={phones.e164Primary.replace("+", "")} />
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-[1.25rem] border border-ink/[0.08] bg-cream-alt sm:mt-5">
            <iframe
              title={`Map showing ${brand.name} in Nathdwara`}
              src={links.mapsEmbed}
              className="block h-[220px] w-full sm:h-[360px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      {/* FAQ: heading on the left, answers on the right. */}
      {faqs.length ? (
        <section className="bg-cream-alt py-10 sm:py-14 lg:py-20">
          <div className="container grid gap-5 sm:gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-14">
            <div>
              <h2 className="font-serif text-[1.6rem] font-semibold leading-tight text-ink sm:text-[2.4rem]">Questions guests ask</h2>
              <p className="mt-1.5 text-sm text-ink/75 sm:mt-2 sm:text-base">
                Something else?{" "}
                <a href={links.whatsappPrimary} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-ink/30 underline-offset-2 hover:decoration-ink">
                  Ask us on WhatsApp
                </a>
                .
              </p>
            </div>
            <div className="divide-y divide-ink/[0.08] rounded-[1.25rem] border border-ink/[0.08] bg-white px-4 sm:px-7">
              {faqs.map((faq) => (
                <details key={faq.q} className="group py-1 [&_summary]:list-none [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-[1.02rem] font-semibold leading-snug text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
                    {faq.q}
                    <Plus className="h-5 w-5 shrink-0 text-ink/60 transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <p className="-mt-1 pb-4 pr-9 text-[0.95rem] leading-7 text-ink/80">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
