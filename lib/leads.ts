/**
 * Leads: everyone who left a phone number on the site.
 *
 * One person is one lead: a new form from the same phone number within a
 * day updates their existing lead (an unfinished booking becomes a booking)
 * instead of adding a duplicate.
 */
import { and, desc, eq, gte, ilike, or, sql, count } from "drizzle-orm";
import { db } from "@/lib/db";
import { leads, type Lead } from "@/lib/db/schema";

export type LeadSource = "booking" | "booking_incomplete" | "contact" | "callback" | "popup";
export type LeadStatus = "new" | "contacted" | "converted" | "lost";

export const LEAD_SOURCES: Record<LeadSource, string> = {
  booking: "Booking",
  booking_incomplete: "Unfinished booking",
  contact: "Contact form",
  callback: "Callback request",
  popup: "Offer popup",
};

export const LEAD_STATUSES: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  converted: "Booked",
  lost: "Not interested",
};

/** Indian mobile numbers to 10 digits; other numbers keep their digits. */
export function normalizePhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

export function isValidPhone(raw: string) {
  const d = normalizePhone(raw);
  return d.length === 10 ? /^[6-9]/.test(d) : d.length >= 8 && d.length <= 15;
}

/** Sources that carry more intent replace weaker ones on the same lead. */
const RANK: Record<string, number> = { popup: 1, callback: 2, contact: 2, booking_incomplete: 3, booking: 4 };

type LeadInput = {
  name?: string;
  phone: string;
  email?: string;
  source: LeadSource;
  roomSlug?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
  message?: string;
  page?: string;
  bookingId?: number | null;
};

/** Adds a lead, or merges it into the same phone number's lead from the last 24 hours. Returns the lead id. */
export async function saveLead(input: LeadInput): Promise<number | null> {
  const phone = normalizePhone(input.phone);
  if (!phone) return null;
  const clean = (s?: string) => (s ?? "").trim().slice(0, 2000);

  const [recent] = await db
    .select()
    .from(leads)
    .where(and(eq(leads.phone, phone), gte(leads.createdAt, sql`now() - interval '24 hours'`)))
    .orderBy(desc(leads.createdAt))
    .limit(1);

  if (recent) {
    const stronger = (RANK[input.source] ?? 0) >= (RANK[recent.source] ?? 0);
    await db
      .update(leads)
      .set({
        name: clean(input.name) || recent.name,
        email: clean(input.email) || recent.email,
        source: stronger ? input.source : recent.source,
        roomSlug: clean(input.roomSlug) || recent.roomSlug,
        checkIn: clean(input.checkIn) || recent.checkIn,
        checkOut: clean(input.checkOut) || recent.checkOut,
        guests: clean(input.guests) || recent.guests,
        message: clean(input.message) || recent.message,
        page: recent.page || clean(input.page),
        bookingId: input.bookingId ?? recent.bookingId,
        updatedAt: new Date(),
      })
      .where(eq(leads.id, recent.id));
    return recent.id;
  }

  const [row] = await db
    .insert(leads)
    .values({
      name: clean(input.name),
      phone,
      email: clean(input.email),
      source: input.source,
      roomSlug: clean(input.roomSlug),
      checkIn: clean(input.checkIn),
      checkOut: clean(input.checkOut),
      guests: clean(input.guests),
      message: clean(input.message),
      page: clean(input.page),
      bookingId: input.bookingId ?? null,
    })
    .returning({ id: leads.id });
  return row?.id ?? null;
}

/** Saves a lead without ever failing the caller (bookings must not break over a lead). */
export async function saveLeadSafely(input: LeadInput) {
  try {
    return await saveLead(input);
  } catch (err) {
    console.error("[leads] save failed", err);
    return null;
  }
}

/* ── Admin ────────────────────────────────────────────────────────────── */

export async function listLeads(filter: { status?: string; source?: string; q?: string; days?: number } = {}): Promise<Lead[]> {
  const where = [];
  if (filter.status && filter.status !== "all") where.push(eq(leads.status, filter.status));
  if (filter.source && filter.source !== "all") where.push(eq(leads.source, filter.source));
  if (filter.days) where.push(gte(leads.createdAt, sql`now() - (${filter.days} || ' days')::interval`));
  if (filter.q?.trim()) {
    const q = `%${filter.q.trim()}%`;
    where.push(or(ilike(leads.name, q), ilike(leads.phone, q), ilike(leads.email, q), ilike(leads.message, q)));
  }
  return db
    .select()
    .from(leads)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(leads.createdAt))
    .limit(500);
}

export async function updateLead(id: number, patch: { status?: LeadStatus; notes?: string }) {
  await db
    .update(leads)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(leads.id, id));
}

export async function deleteLead(id: number) {
  await db.delete(leads).where(eq(leads.id, id));
}

/** Counts for the dashboard: leads by status, and new leads in the last 7 and previous 7 days. */
export async function leadStats() {
  const [byStatus, week] = await Promise.all([
    db.select({ status: leads.status, n: count() }).from(leads).groupBy(leads.status),
    db.execute<{ d7: number; prev7: number; today: number }>(sql`
      select
        count(*) filter (where created_at >= now() - interval '7 days')::int as d7,
        count(*) filter (where created_at >= now() - interval '14 days' and created_at < now() - interval '7 days')::int as prev7,
        count(*) filter (where created_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')::int as today
      from leads
    `),
  ]);
  const get = (s: string) => Number(byStatus.find((r) => r.status === s)?.n ?? 0);
  const w = week.rows[0];
  return {
    new: get("new"),
    contacted: get("contacted"),
    converted: get("converted"),
    lost: get("lost"),
    total: byStatus.reduce((a, r) => a + Number(r.n), 0),
    d7: Number(w?.d7 ?? 0),
    prev7: Number(w?.prev7 ?? 0),
    today: Number(w?.today ?? 0),
  };
}

/** Leads per source over the last `days` days. */
export async function leadsBySource(days = 30) {
  const rows = await db
    .select({ source: leads.source, n: count() })
    .from(leads)
    .where(gte(leads.createdAt, sql`now() - (${days} || ' days')::interval`))
    .groupBy(leads.source)
    .orderBy(desc(count()));
  return rows.map((r) => ({ source: r.source, n: Number(r.n) }));
}
