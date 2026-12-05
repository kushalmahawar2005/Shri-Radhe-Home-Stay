import Link from "next/link";
import { Eye, MessageCircle, Phone, Radio, Users } from "lucide-react";
import { clickCounts, dailyTraffic, deviceSplit, liveVisitors, topCities, topPages, topSources, trafficTotals } from "@/lib/analytics";
import { TrafficChart, Donut } from "@/components/admin/charts";
import { BarList, Delta, PAGE_LABEL, PageHeader, Panel, SOURCE_LABEL, StatCard } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata = { title: "Visitors" };

const RANGES = [7, 30, 90] as const;

export default async function VisitorsPage({ searchParams }: { searchParams: { days?: string } }) {
  const days = RANGES.find((d) => String(d) === searchParams.days) ?? 30;
  const [series, totals, pages, sources, devices, cities, clicks, live] = await Promise.all([
    dailyTraffic(days),
    trafficTotals(),
    topPages(days),
    topSources(days),
    deviceSplit(days),
    topCities(days),
    clickCounts(days),
    liveVisitors(),
  ]);

  const sumVisitors = series.reduce((a, d) => a + d.visitors, 0);
  const best = series.reduce((a, d) => (d.visitors > a.visitors ? d : a), series[0] ?? { day: "", visitors: 0, views: 0 });
  const topSource = sources[0];
  const phone = devices.find((d) => d.key === "mobile")?.visitors ?? 0;
  const deviceTotal = devices.reduce((a, d) => a + d.visitors, 0) || 1;

  const insight = sumVisitors
    ? `${sumVisitors.toLocaleString("en-IN")} visits in the last ${days} days. ${
        topSource ? `Most came from ${SOURCE_LABEL[topSource.key] ?? topSource.key}` : ""
      }${phone ? `, and ${Math.round((phone / deviceTotal) * 100)}% were on a phone` : ""}.${
        best?.visitors ? ` Busiest day: ${new Date(`${best.day}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}.` : ""
      }`
    : "No visits counted yet. Numbers start to appear as soon as people open the website.";

  return (
    <div className="space-y-5">
      <PageHeader
        title="Visitors"
        description="Who is visiting the website, where they come from and what they look at."
        action={
          <div className="inline-flex rounded-full border border-ink/10 bg-white p-1" role="group" aria-label="Date range">
            {RANGES.map((d) => (
              <Link
                key={d}
                href={`/admin/visitors?days=${d}`}
                aria-current={d === days ? "page" : undefined}
                className={cn("rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors", d === days ? "bg-emerald text-cream-light" : "text-ink/70 hover:text-ink")}
              >
                {d} days
              </Link>
            ))}
          </div>
        }
      />

      <p className="rounded-2xl border border-gold/30 bg-cream-alt px-4 py-3 text-[15px] text-ink">{insight}</p>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="On the site now" value={live} hint="Last 5 minutes" icon={Radio} highlight={live > 0} />
        <StatCard label="Visitors today" value={totals.today.visitors} hint={`Yesterday ${totals.yesterday.visitors}`} icon={Users} />
        <StatCard label="Visitors, 7 days" value={totals.d7.visitors} delta={<Delta now={totals.d7.visitors} before={totals.prev7.visitors} />} hint={`${totals.d7.views} page views`} icon={Eye} />
        <StatCard label="WhatsApp + call taps" value={clicks.whatsapp + clicks.call} hint={`${clicks.whatsapp} WhatsApp · ${clicks.call} call, ${days} days`} icon={MessageCircle} />
      </div>

      <Panel title="Visitors per day" description="Solid line: people. Dotted line: pages they opened.">
        <TrafficChart data={series} height={260} />
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Where they come from">
          <BarList items={sources.map((s) => ({ label: SOURCE_LABEL[s.key] ?? s.key, value: s.visitors }))} />
        </Panel>
        <Panel title="Most viewed pages">
          <BarList items={pages.map((p) => ({ label: PAGE_LABEL(p.key), value: p.visitors, sub: `${p.views} views` }))} />
        </Panel>
        <Panel title="Phone or computer">
          <Donut data={["mobile", "desktop", "tablet"].map((k) => ({ label: k === "mobile" ? "Phone" : k === "desktop" ? "Computer" : "Tablet", value: devices.find((d) => d.key === k)?.visitors ?? 0 }))} />
        </Panel>
        <Panel title="Cities" description="Shown once the site is live on Vercel.">
          <BarList items={cities.map((c) => ({ label: c.key, value: c.visitors }))} empty="No city data yet." />
        </Panel>
      </div>

      <Panel>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink/75">
          <span className="inline-flex items-center gap-2"><MessageCircle className="h-4 w-4" /> {clicks.whatsapp} WhatsApp taps</span>
          <span className="inline-flex items-center gap-2"><Phone className="h-4 w-4" /> {clicks.call} call taps</span>
          <span>Offer popup shown {clicks.popupShown} times</span>
        </div>
        <p className="mt-2 text-xs text-ink/50">No cookies are used. A visitor is counted once a day; IP addresses are never stored.</p>
      </Panel>
    </div>
  );
}
