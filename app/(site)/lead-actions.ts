"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { isDbConfigured } from "@/lib/db";
import { isValidPhone, saveLeadSafely, type LeadSource } from "@/lib/leads";
import { allowHit } from "@/lib/auth/rate-limit";
import { notifyAdminsQuickly } from "@/lib/push";

const schema = z.object({
  name: z.string().max(120).default(""),
  phone: z.string().min(6).max(20),
  email: z.string().max(200).default(""),
  source: z.enum(["booking_incomplete", "contact", "callback", "popup"]),
  roomSlug: z.string().max(120).default(""),
  checkIn: z.string().max(20).default(""),
  checkOut: z.string().max(20).default(""),
  guests: z.string().max(60).default(""),
  message: z.string().max(2000).default(""),
  page: z.string().max(300).default(""),
  /** Honeypot: people never see this field, bots fill it in. */
  website: z.string().max(200).default(""),
});

export type LeadResult = { ok: boolean; error?: "invalid-phone" | "busy" | "failed" };

const TITLES: Record<string, string> = {
  contact: "💬 New enquiry",
  callback: "📞 Callback requested",
  popup: "🎁 New lead from the offer",
};

/** Saves a phone number left on the site as a lead, and tells the owner about callbacks and enquiries. */
export async function submitLead(input: z.input<typeof schema>): Promise<LeadResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success || !isValidPhone(parsed.data.phone)) return { ok: false, error: "invalid-phone" };
  const data = parsed.data;
  if (data.website) return { ok: true }; // a bot: pretend it worked
  if (!isDbConfigured()) return { ok: false, error: "failed" };

  const h = headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  if (!(await allowHit(`lead:${ip}`, 12, 60))) return { ok: false, error: "busy" };

  const id = await saveLeadSafely({ ...data, source: data.source as LeadSource });
  if (!id) return { ok: false, error: "failed" };

  // An unfinished booking is not news yet; everything else is someone waiting for a call.
  if (data.source !== "booking_incomplete") {
    await notifyAdminsQuickly({
      title: TITLES[data.source] ?? "New lead",
      body: [data.name || "A visitor", data.phone, data.message.slice(0, 80)].filter(Boolean).join(" · "),
      url: "/admin/leads/",
      tag: `lead-${id}`,
    });
  }
  return { ok: true };
}
