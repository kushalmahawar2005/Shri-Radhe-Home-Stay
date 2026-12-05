"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitContactMessage } from "@/app/(site)/contact/actions";

/** Opens the guest's enquiry directly in WhatsApp for review and sending. */
export function ContactForm({ whatsappNumber }: { whatsappNumber: string }) {
  const inputCls =
    "w-full min-w-0 rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink/45 transition-colors focus-visible:border-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/15";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const field = (key: string) => String(data.get(key) ?? "").trim();
    const message = [
      "Jai Shri Krishna! I have an enquiry.",
      `Name: ${field("name")}`,
      ...(field("phone") ? [`Phone: ${field("phone")}`] : []),
      ...(field("email") ? [`Email: ${field("email")}`] : []),
      "",
      field("message"),
    ].join("\n");

    // Keep a copy in the admin inbox and leads before handing over to WhatsApp;
    // never hold the guest up for more than a moment.
    await Promise.race([
      submitContactMessage({
        name: field("name"),
        phone: field("phone"),
        email: field("email"),
        message: field("message"),
      }).catch(() => null),
      new Promise((r) => setTimeout(r, 1500)),
    ]);

    window.location.assign(
      `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-5"
    >
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 sm:gap-4">
        <label className="flex min-w-0 flex-col gap-1 text-sm font-medium text-ink">
          Name
          <input name="name" autoComplete="name" required className={inputCls} placeholder="Your name" />
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-sm font-medium text-ink">
          Phone
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required minLength={10} className={inputCls} placeholder="Mobile number" />
        </label>
      </div>
      <label className="mt-3 flex flex-col gap-1 text-xs font-medium text-ink/80 sm:mt-4 sm:text-sm">
        Email (optional)
        <input name="email" type="email" autoComplete="email" className={inputCls} placeholder="you@example.com" />
      </label>
      <label className="mt-3 flex flex-col gap-1 text-xs font-medium text-ink/80 sm:mt-4 sm:text-sm">
        Your enquiry
        <textarea
          name="message"
          required
          rows={4}
          className={`${inputCls} resize-y`}
          placeholder="Travel dates, number of guests or any questions…"
        />
      </label>
      <Button type="submit" variant="primary" className="mt-5 w-full gap-1.5 px-3">
        <MessageCircle className="h-4 w-4" /> Send on WhatsApp
      </Button>
    </form>
  );
}
