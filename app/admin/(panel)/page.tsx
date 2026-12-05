import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  CalendarClock,
  CalendarRange,
  ExternalLink,
  Eye,
  Images,
  Inbox,
  LogIn,
  LogOut as LeaveIcon,
  MessageCircle,
  Phone,
  PhoneIncoming,
  Users,
  UserRound,
} from "lucide-react";
import { getDashboardStats, listBookings, listMessages } from "@/lib/db/queries";
import { AdminAppCard } from "@/components/admin/app-tools";
import { clickCounts, dailyTraffic, topSources, trafficTotals } from "@/lib/analytics";
import { leadStats, listLeads, LEAD_SOURCES, type LeadSource } from "@/lib/leads";
import { TrafficChart } from "@/components/admin/charts";
import { Delta, Panel, SOURCE_LABEL, StatCard } from "@/components/admin/ui";
import { Tabs } from "@/components/admin/tabs";

function fmtDate(d: string | null) {
  if (!d) return "Date not added";
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function whatsappUrl(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10) digits = `91${digits}`;
  return `https://wa.me/${digits}`;
}

/** Website numbers; null if the analytics tables are not there yet, so the rest still loads. */
async function websiteNumbers() {
  try {
    const [series, totals, sources, leads, waiting, clicks] = await Promise.all([
      dailyTraffic(14),
      trafficTotals(),
      topSources(7),
      leadStats(),
      listLeads({ status: "new" }),
      clickCounts(7),
    ]);
    return { series, totals, sources, leads, waiting: waiting.slice(0, 5), clicks };
  } catch (err) {
    console.error("[dashboard] website numbers unavailable", err);
    return null;
  }
}

/** Round call and WhatsApp buttons for a phone number. */
function ContactButtons({ phone, name }: { phone: string; name: string }) {
  return (
    <div className="flex shrink-0 gap-1.5">
      <a href={`tel:${phone}`} aria-label={`Call ${name}`} className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink/35">
        <Phone className="h-4 w-4" />
      </a>
      <a href={whatsappUrl(phone)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${name}`} className="grid h-9 w-9 place-items-center rounded-full bg-[#1FA855] text-white transition-colors hover:bg-[#178C46]">
        <MessageCircle className="h-4 w-4" />
      </a>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl bg-cream/70 px-3.5 py-4 text-sm text-ink/60">{children}</p>;
}

export default async function AdminDashboard() {
  const [stats, bookingRows, messages, site] = await Promise.all([
    getDashboardStats(),
    listBookings(),
    listMessages(),
    websiteNumbers(),
  ]);

  const pending = bookingRows.filter(({ booking }) => booking.kind === "request" && booking.status === "pending").slice(0, 5);
  const newMessages = messages.filter((m) => m.status === "new").slice(0, 5);
  const todayKey = new Date().toISOString().slice(0, 10);
  const requestsOnly = bookingRows.filter(({ booking }) => booking.kind === "request");
  const arrivals = requestsOnly.filter(({ booking }) => booking.status === "confirmed" && booking.checkIn <= todayKey && booking.checkOut > todayKey);
  const staying = requestsOnly.filter(({ booking }) => booking.status === "checked_in");
  const leavingToday = staying.filter(({ booking }) => booking.checkOut <= todayKey);

  const now = new Date();
  const hour = Number(now.toLocaleString("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  // One plain sentence: what needs doing first.
  const todo = [
    stats.pendingBookings ? `${stats.pendingBookings} booking request${stats.pendingBookings === 1 ? "" : "s"} to review` : "",
    site?.leads.new ? `${site.leads.new} lead${site.leads.new === 1 ? "" : "s"} to call` : "",
    stats.newMessages ? `${stats.newMessages} new message${stats.newMessages === 1 ? "" : "s"}` : "",
  ].filter(Boolean);
  const traffic = site?.totals.d7.visitors
    ? ` ${site.totals.d7.visitors} people visited the website this week${site.sources[0] ? `, most from ${SOURCE_LABEL[site.sources[0].key] ?? site.sources[0].key}` : ""}.`
    : "";
  const insight = (todo.length ? `You have ${todo.join(", ")}.` : "You are all caught up.") + traffic;

  const today = [
    { label: "Arriving", icon: LogIn, rows: arrivals, empty: "No arrivals" },
    { label: "Staying now", icon: UserRound, rows: staying, empty: "No guests checked in" },
    { label: "Leaving today", icon: LeaveIcon, rows: leavingToday, empty: "Nobody checking out" },
  ];

  const quickLinks = [
    { label: "Bookings", href: "/admin/bookings", icon: Inbox },
    { label: "Block dates", href: "/admin/availability", icon: CalendarRange },
    { label: "Rooms", href: "/admin/rooms", icon: BedDouble },
    { label: "Photos", href: "/admin/gallery", icon: Images },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-ink/60">{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" })}</p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">{greeting}</h1>
        </div>
        <Link href="/" target="_blank" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink/30">
          <ExternalLink className="h-4 w-4" /> View website
        </Link>
      </div>

      <p className="rounded-2xl border border-gold/30 bg-cream-alt px-4 py-3 text-[15px] leading-6 text-ink">{insight}</p>

      {/* Key numbers: two per row on phones */}
      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Booking requests" value={stats.pendingBookings} hint={`${stats.confirmedBookings} upcoming stays`} icon={CalendarClock} href="/admin/bookings?status=new" highlight={stats.pendingBookings > 0} />
        <StatCard label="Leads to call" value={site?.leads.new ?? 0} hint={`${site?.leads.d7 ?? 0} new this week`} icon={PhoneIncoming} href="/admin/leads?status=new" highlight={Boolean(site?.leads.new)} />
        <StatCard label="Visitors today" value={site?.totals.today.visitors ?? 0} hint={`Yesterday ${site?.totals.yesterday.visitors ?? 0}`} icon={Users} href="/admin/visitors?days=7" />
        <StatCard
          label="Visitors, 7 days"
          value={site?.totals.d7.visitors ?? 0}
          delta={site ? <Delta now={site.totals.d7.visitors} before={site.totals.prev7.visitors} /> : null}
          hint={`${(site?.clicks.whatsapp ?? 0) + (site?.clicks.call ?? 0)} WhatsApp + call taps`}
          icon={Eye}
          href="/admin/visitors?days=7"
        />
      </section>

      {/* Traffic and today */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <Panel
          title="Website visitors"
          description="Last 14 days"
          action={
            <Link href="/admin/visitors" className="inline-flex items-center gap-1 text-sm font-semibold text-ink hover:underline">
              Details <ArrowRight className="h-4 w-4" />
            </Link>
          }
        >
          {site ? <TrafficChart data={site.series} height={190} /> : <Empty>Visitor numbers are not available yet.</Empty>}
        </Panel>

        <Panel title="Today" description={`${stats.rooms} rooms`}>
          <ul className="divide-y divide-ink/[0.07]">
            {today.map((t) => (
              <li key={t.label} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-ink/70">
                  <t.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{t.label}</p>
                  <p className="truncate text-xs text-ink/55">
                    {t.rows.map(({ booking, roomName }) => `${booking.guestName || "Guest"} (${roomName ?? "room"})`).join(", ") || t.empty}
                  </p>
                </div>
                <span className="text-lg font-semibold tabular-nums text-ink">{t.rows.length}</span>
              </li>
            ))}
          </ul>
          {arrivals.length ? (
            <Link href="/admin/bookings?status=upcoming" className="mt-3 inline-flex text-sm font-semibold text-ink hover:underline">
              Check in arriving guests
            </Link>
          ) : null}
        </Panel>
      </div>

      {/* What needs an answer */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Booking requests"
          description="Waiting for your decision"
          action={<Link href="/admin/bookings" className="text-sm font-semibold text-ink hover:underline">See all</Link>}
        >
          {pending.length ? (
            <ul className="divide-y divide-ink/[0.07]">
              {pending.map(({ booking, roomName }) => (
                <li key={booking.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <Link href="/admin/bookings" className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{booking.guestName || "Guest"}</p>
                    <p className="truncate text-xs text-ink/60">
                      {roomName || "Room"} · {fmtDate(booking.checkIn)} – {fmtDate(booking.checkOut)}
                    </p>
                  </Link>
                  {booking.phone ? <ContactButtons phone={booking.phone} name={booking.guestName || "guest"} /> : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty>You&rsquo;re all caught up. No new booking requests.</Empty>
          )}
        </Panel>

        <Panel>
          <Tabs
            tabs={[
              {
                value: "leads",
                label: "Leads to call",
                count: site?.leads.new ?? 0,
                content: site?.waiting.length ? (
                  <ul className="divide-y divide-ink/[0.07]">
                    {site.waiting.map((l) => (
                      <li key={l.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                        <Link href="/admin/leads?status=new" className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">{l.name || l.phone}</p>
                          <p className="truncate text-xs text-ink/60">
                            {LEAD_SOURCES[l.source as LeadSource] ?? l.source} · {l.phone}
                          </p>
                        </Link>
                        <ContactButtons phone={l.phone} name={l.name || l.phone} />
                      </li>
                    ))}
                    <li className="pt-2.5">
                      <Link href="/admin/leads" className="text-sm font-semibold text-ink hover:underline">All leads</Link>
                    </li>
                  </ul>
                ) : (
                  <Empty>No one is waiting for a call.</Empty>
                ),
              },
              {
                value: "messages",
                label: "Messages",
                count: stats.newMessages,
                content: newMessages.length ? (
                  <ul className="divide-y divide-ink/[0.07]">
                    {newMessages.map((m) => (
                      <li key={m.id} className="py-2.5 first:pt-0">
                        <Link href="/admin/bookings?view=messages" className="block">
                          <p className="truncate text-sm font-semibold text-ink">{m.name || "Visitor"}</p>
                          <p className="line-clamp-2 text-xs text-ink/60">{m.message}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>No new messages right now.</Empty>
                ),
              },
            ]}
          />
        </Panel>
      </div>

      {/* Shortcuts */}
      <nav aria-label="Quick actions" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {quickLinks.map(({ label, href, icon: Icon }) => (
          <Link key={href} href={href} className="flex items-center gap-2.5 rounded-2xl border border-ink/[0.08] bg-white px-3.5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink/20">
            <Icon className="h-4 w-4 text-ink/60" />
            {label}
            <ArrowRight className="ml-auto h-4 w-4 text-ink/40" />
          </Link>
        ))}
      </nav>

      <AdminAppCard />
    </div>
  );
}
