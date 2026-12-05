"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { CalendarDays, MessageCircle, Phone, StickyNote, Trash2, Users } from "lucide-react";
import type { Lead } from "@/lib/db/schema";
import { removeLead, saveLeadNotes, setLeadStatus } from "@/app/admin/(panel)/leads/actions";
import { Select } from "@/components/admin/select";
import { cn } from "@/lib/utils";

const STATUS = [
  { value: "new", label: "New", dot: "#D9A043" },
  { value: "contacted", label: "Contacted", dot: "#3B6EA8" },
  { value: "converted", label: "Booked", dot: "#2E7D4F" },
  { value: "lost", label: "Not interested", dot: "#A8A29E" },
];

const SOURCE: Record<string, { label: string; cls: string }> = {
  booking: { label: "Booking", cls: "bg-emerald/10 text-emerald" },
  booking_incomplete: { label: "Unfinished booking", cls: "bg-amber-50 text-amber-800" },
  contact: { label: "Contact form", cls: "bg-sky-50 text-sky-800" },
  callback: { label: "Callback", cls: "bg-violet-50 text-violet-800" },
  popup: { label: "Offer popup", cls: "bg-rose-50 text-rose-800" },
};

function wa(phone: string, name: string) {
  const d = phone.replace(/\D/g, "");
  const num = d.length === 10 ? `91${d}` : d;
  const text = `Jai Shri Krishna${name ? ` ${name}` : ""}! This is Shri Radha Villa Stay, Nathdwara. You asked about a stay with us. How can we help?`;
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

function when(d: Date | string) {
  const date = new Date(d);
  const mins = Math.round((Date.now() - date.getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)} h ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const niceDate = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : d;

export function LeadsFilters({ counts }: { counts: Record<string, number> }) {
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get("status") ?? "all";
  const source = params.get("source") ?? "all";
  function go(next: Record<string, string>) {
    const p = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === "all") p.delete(k);
      else p.set(k, v);
    }
    router.push(`/admin/leads${p.toString() ? `?${p}` : ""}`);
  }
  const tabs = [{ value: "all", label: "All" }, ...STATUS];
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-ink/[0.08] bg-white p-2.5 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap gap-1" role="tablist" aria-label="Lead status">
        {tabs.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={status === t.value}
            onClick={() => go({ status: t.value })}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              status === t.value ? "bg-emerald text-cream-light" : "text-ink/70 hover:bg-cream hover:text-ink"
            )}
          >
            {t.label}
            <span className={cn("tabular-nums text-xs", status === t.value ? "text-white/70" : "text-ink/45")}>{counts[t.value] ?? 0}</span>
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <Select
          label="Source"
          value={source}
          onValueChange={(v) => go({ source: v })}
          options={[{ value: "all", label: "All sources" }, ...Object.entries(SOURCE).map(([value, s]) => ({ value, label: s.label }))]}
          className="w-[9.5rem] shrink-0 sm:w-[11rem]"
        />
        <form
          className="min-w-0 flex-1 md:flex-none"
          onSubmit={(e) => {
            e.preventDefault();
            go({ q: String(new FormData(e.currentTarget).get("q") ?? "") });
          }}
        >
          <input
            name="q"
            defaultValue={params.get("q") ?? ""}
            placeholder="Search name or number"
            className="h-9 w-full min-w-0 rounded-full md:w-[13rem] border border-ink/12 bg-white px-3.5 text-sm text-ink outline-none placeholder:text-ink/40 focus-visible:ring-2 focus-visible:ring-emerald/25"
          />
        </form>
      </div>
    </div>
  );
}

function LeadCard({ lead, roomName }: { lead: Lead; roomName?: string }) {
  const [pending, start] = useTransition();
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes);
  const [editing, setEditing] = useState(false);
  const src = SOURCE[lead.source] ?? { label: lead.source, cls: "bg-ink/5 text-ink" };

  return (
    <li className={cn("rounded-2xl border bg-white p-4 transition-opacity", status === "new" ? "border-amber-200" : "border-ink/[0.08]", pending && "opacity-60")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[15px] font-semibold text-ink">{lead.name || "No name"}</p>
            <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", src.cls)}>{src.label}</span>
            <span className="text-xs text-ink/50">{when(lead.createdAt)}</span>
          </div>
          <a href={`tel:${lead.phone}`} className="mt-0.5 block text-[15px] font-medium tabular-nums text-ink/85 hover:underline">
            {lead.phone}
          </a>
          {lead.email ? <p className="truncate text-sm text-ink/60">{lead.email}</p> : null}
        </div>
        <Select
          label="Lead status"
          value={status}
          options={STATUS}
          disabled={pending}
          className="w-[10.5rem]"
          onValueChange={(v) => {
            const prev = status;
            setStatus(v);
            start(async () => {
              try {
                await setLeadStatus(lead.id, v as "new");
                toast.success(`Marked as ${STATUS.find((s) => s.value === v)?.label}`);
              } catch {
                setStatus(prev);
                toast.error("Could not update. Try again.");
              }
            });
          }}
        />
      </div>

      {roomName || lead.checkIn || lead.guests ? (
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/70">
          {roomName ? <span>{roomName}</span> : null}
          {lead.checkIn ? (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" /> {niceDate(lead.checkIn)}
              {lead.checkOut ? ` – ${niceDate(lead.checkOut)}` : ""}
            </span>
          ) : null}
          {lead.guests ? (
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> {lead.guests}
            </span>
          ) : null}
        </p>
      ) : null}
      {lead.message ? <p className="mt-2 line-clamp-3 rounded-xl bg-cream/70 px-3 py-2 text-sm text-ink/80">{lead.message}</p> : null}

      {editing ? (
        <form
          className="mt-3 grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              await saveLeadNotes(lead.id, notes);
              setEditing(false);
              toast.success("Note saved");
            });
          }}
        >
          <textarea
            autoFocus
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Called, coming on 12th with family of 5"
            className="w-full rounded-xl border border-ink/15 px-3 py-2 text-sm outline-none focus-visible:border-emerald"
          />
          <div className="flex gap-2">
            <button type="submit" className="rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-white">Save note</button>
            <button type="button" onClick={() => { setNotes(lead.notes); setEditing(false); }} className="rounded-full px-3 py-1.5 text-sm text-ink/70 hover:text-ink">Cancel</button>
          </div>
        </form>
      ) : notes ? (
        <p className="mt-2 text-sm text-ink/70"><span className="font-semibold text-ink/80">Note:</span> {notes}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <a href={`tel:${lead.phone}`} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 px-3.5 text-sm font-semibold text-ink hover:border-ink/30">
          <Phone className="h-4 w-4" /> Call
        </a>
        <a href={wa(lead.phone, lead.name)} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1FA855] px-3.5 text-sm font-semibold text-white hover:bg-[#178C46]">
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
        {!editing ? (
          <button type="button" onClick={() => setEditing(true)} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-ink/70 hover:bg-cream hover:text-ink">
            <StickyNote className="h-4 w-4" /> {notes ? "Edit note" : "Add note"}
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => {
            if (!window.confirm("Delete this lead?")) return;
            start(async () => {
              await removeLead(lead.id);
              toast.success("Lead deleted");
            });
          }}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-ink/50 hover:bg-red-50 hover:text-red-600"
          aria-label="Delete lead"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

export function LeadsList({ leads, rooms }: { leads: Lead[]; rooms: Record<string, string> }) {
  if (!leads.length) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/15 bg-white px-5 py-10 text-center">
        <p className="font-semibold text-ink">No leads here yet</p>
        <p className="mt-1 text-sm text-ink/60">Numbers left on the booking form, contact form, callback box and offer popup show up here.</p>
      </div>
    );
  }
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {leads.map((l) => (
        <LeadCard key={`${l.id}-${l.updatedAt.toString()}`} lead={l} roomName={rooms[l.roomSlug]} />
      ))}
    </ul>
  );
}
