import { Download, PhoneIncoming, Sparkles, Target, UserCheck } from "lucide-react";
import { leadStats, leadsBySource, listLeads, LEAD_SOURCES, type LeadSource } from "@/lib/leads";
import { listRooms } from "@/lib/db/queries";
import { LeadsFilters, LeadsList } from "@/components/admin/leads-board";
import { BarList, Delta, PageHeader, Panel, StatCard } from "@/components/admin/ui";

export const metadata = { title: "Leads" };

export default async function LeadsPage({ searchParams }: { searchParams: { status?: string; source?: string; q?: string } }) {
  const [rows, stats, bySource, rooms] = await Promise.all([
    listLeads({ status: searchParams.status, source: searchParams.source, q: searchParams.q }),
    leadStats(),
    leadsBySource(30),
    listRooms().catch(() => []),
  ]);
  const roomNames = Object.fromEntries(rooms.map((r) => [r.slug, r.name]));
  const rate = stats.total ? Math.round((stats.converted / stats.total) * 100) : 0;
  const insight = stats.total
    ? `${stats.new} ${stats.new === 1 ? "person is" : "people are"} waiting for a call. ${stats.d7} new lead${stats.d7 === 1 ? "" : "s"} this week; ${rate}% of all leads have booked.`
    : "No leads yet. Every number left on the website will appear here.";

  return (
    <div className="space-y-5">
      <PageHeader
        title="Leads"
        description="Everyone who left a phone number. Call them, then mark how it went."
        action={
          <a href="/admin/leads-export" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 text-sm font-semibold text-ink hover:border-ink/30">
            <Download className="h-4 w-4" /> Download Excel (CSV)
          </a>
        }
      />
      <p className="rounded-2xl border border-gold/30 bg-cream-alt px-4 py-3 text-[15px] text-ink">{insight}</p>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Waiting for a call" value={stats.new} icon={PhoneIncoming} highlight={stats.new > 0} href="/admin/leads?status=new" />
        <StatCard label="New this week" value={stats.d7} delta={<Delta now={stats.d7} before={stats.prev7} />} hint={`${stats.today} today`} icon={Sparkles} />
        <StatCard label="Booked" value={stats.converted} hint={`${rate}% of all leads`} icon={UserCheck} href="/admin/leads?status=converted" />
        <StatCard label="All leads" value={stats.total} hint={`${stats.contacted} contacted`} icon={Target} />
      </div>

      <LeadsFilters
        counts={{ all: stats.total, new: stats.new, contacted: stats.contacted, converted: stats.converted, lost: stats.lost }}
      />
      <LeadsList leads={rows} rooms={roomNames} />

      {bySource.length ? (
        <Panel title="Where leads come from" description="Last 30 days">
          <BarList items={bySource.map((s) => ({ label: LEAD_SOURCES[s.source as LeadSource] ?? s.source, value: s.n }))} />
        </Panel>
      ) : null}
    </div>
  );
}
