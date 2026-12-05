/**
 * Privacy-friendly visitor counting for the admin dashboard.
 *
 * No cookies, and no IP address is stored. A visitor is a hash of the IP,
 * the browser, the day and a server secret, so one person counts once a day
 * and the hash cannot be turned back into an IP. Bots are skipped.
 */
import crypto from "crypto";
import { and, count, countDistinct, desc, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { pageViews, siteEvents } from "@/lib/db/schema";

/* ── Recording ────────────────────────────────────────────────────────── */

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp\/|headless|lighthouse|pagespeed|vercel|curl|wget|python|axios|node-fetch/i;

export function isBot(ua: string) {
  return !ua || BOT.test(ua);
}

export function visitorHash(ip: string, ua: string) {
  const day = new Date().toISOString().slice(0, 10);
  const secret = process.env.AUTH_SECRET || "srv-analytics";
  return crypto.createHash("sha256").update(`${secret}|${day}|${ip}|${ua}`).digest("hex").slice(0, 32);
}

export function deviceOf(ua: string): "mobile" | "tablet" | "desktop" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}

/** Where the visit came from, from the referrer and any ?utm_source. */
export function sourceOf(referrer: string, utm: string): { source: string; host: string } {
  let host = "";
  try {
    host = referrer ? new URL(referrer).hostname.replace(/^www\./, "") : "";
  } catch {
    host = "";
  }
  const hay = `${utm} ${host}`.toLowerCase();
  const rules: [RegExp, string][] = [
    [/google/, "google"],
    [/instagram/, "instagram"],
    [/facebook|fb\.|^m\.facebook/, "facebook"],
    [/whatsapp|wa\.me/, "whatsapp"],
    [/youtube|youtu\.be/, "youtube"],
    [/bing/, "bing"],
    [/chatgpt|openai|perplexity|claude|gemini|copilot/, "ai"],
  ];
  for (const [re, name] of rules) if (re.test(hay)) return { source: name, host };
  if (utm) return { source: "other", host: host || utm };
  return { source: host ? "other" : "direct", host };
}

export async function recordPageView(v: {
  path: string;
  visitor: string;
  source: string;
  referrer: string;
  device: string;
  country: string;
  city: string;
}) {
  await db.insert(pageViews).values(v);
}

export async function recordEvent(e: { type: string; path: string; visitor: string }) {
  await db.insert(siteEvents).values(e);
}

/* ── Reading (admin) ──────────────────────────────────────────────────── */

export type DayPoint = { day: string; visitors: number; views: number };

const since = (days: number) => sql`now() - (${days} || ' days')::interval`;

/** Visitors and views per day for the last `days` days, oldest first, with empty days filled in (IST). */
export async function dailyTraffic(days: number): Promise<DayPoint[]> {
  const rows = await db.execute<{ day: string; visitors: number; views: number }>(sql`
    select to_char(d.day, 'YYYY-MM-DD') as day,
           coalesce(count(distinct v.visitor), 0)::int as visitors,
           coalesce(count(v.id), 0)::int as views
    from generate_series(
           (now() at time zone 'Asia/Kolkata')::date - (${days - 1})::int,
           (now() at time zone 'Asia/Kolkata')::date,
           interval '1 day') as d(day)
    left join page_views v
      on (v.created_at at time zone 'Asia/Kolkata')::date = d.day::date
    group by d.day
    order by d.day
  `);
  return rows.rows.map((r) => ({ day: r.day, visitors: Number(r.visitors), views: Number(r.views) }));
}

/** Unique visitors and views since the start of today, and over the last 7 and 30 days. */
export async function trafficTotals() {
  const rows = await db.execute<{ k: string; visitors: number; views: number }>(sql`
    select 'today' as k, count(distinct visitor)::int as visitors, count(*)::int as views
      from page_views where created_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
    union all
    select 'yesterday', count(distinct visitor)::int, count(*)::int
      from page_views
      where created_at >= (date_trunc('day', now() at time zone 'Asia/Kolkata') - interval '1 day') at time zone 'Asia/Kolkata'
        and created_at <  date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
    union all
    select 'd7', count(distinct visitor)::int, count(*)::int from page_views where created_at >= now() - interval '7 days'
    union all
    select 'prev7', count(distinct visitor)::int, count(*)::int from page_views
      where created_at >= now() - interval '14 days' and created_at < now() - interval '7 days'
    union all
    select 'd30', count(distinct visitor)::int, count(*)::int from page_views where created_at >= now() - interval '30 days'
  `);
  const get = (k: string) => {
    const r = rows.rows.find((x) => x.k === k);
    return { visitors: Number(r?.visitors ?? 0), views: Number(r?.views ?? 0) };
  };
  return { today: get("today"), yesterday: get("yesterday"), d7: get("d7"), prev7: get("prev7"), d30: get("d30") };
}

/** Top values of one column over the last `days` days, by unique visitors. */
async function topBy(column: "path" | "source" | "device" | "city", days: number, limit: number) {
  const col = pageViews[column];
  const rows = await db
    .select({ key: col, visitors: countDistinct(pageViews.visitor), views: count() })
    .from(pageViews)
    .where(and(gte(pageViews.createdAt, since(days)), column === "city" ? sql`${col} <> ''` : undefined))
    .groupBy(col)
    .orderBy(desc(countDistinct(pageViews.visitor)))
    .limit(limit);
  return rows.map((r) => ({ key: r.key || "Unknown", visitors: Number(r.visitors), views: Number(r.views) }));
}

export const topPages = (days = 30) => topBy("path", days, 8);
export const topSources = (days = 30) => topBy("source", days, 8);
export const deviceSplit = (days = 30) => topBy("device", days, 3);
export const topCities = (days = 30) => topBy("city", days, 6);

/** WhatsApp and call button presses over the last `days` days. */
export async function clickCounts(days = 30) {
  const rows = await db
    .select({ type: siteEvents.type, n: count() })
    .from(siteEvents)
    .where(gte(siteEvents.createdAt, since(days)))
    .groupBy(siteEvents.type);
  const get = (t: string) => Number(rows.find((r) => r.type === t)?.n ?? 0);
  return { whatsapp: get("whatsapp_click"), call: get("call_click"), popupShown: get("popup_shown") };
}

/** Visitors on the site in the last 5 minutes. */
export async function liveVisitors() {
  const [row] = await db
    .select({ n: countDistinct(pageViews.visitor) })
    .from(pageViews)
    .where(gte(pageViews.createdAt, sql`now() - interval '5 minutes'`));
  return Number(row?.n ?? 0);
}

