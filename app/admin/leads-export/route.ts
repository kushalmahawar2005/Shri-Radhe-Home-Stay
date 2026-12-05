import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { LEAD_SOURCES, LEAD_STATUSES, listLeads, type LeadSource, type LeadStatus } from "@/lib/leads";

export const dynamic = "force-dynamic";

/** All leads as a CSV file, for Excel or Google Sheets. Admins only. */
export async function GET() {
  if (!(await getSession())) return new NextResponse("Not signed in", { status: 401 });
  const rows = await listLeads();
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    // Quote everything; neutralise formulas so a lead cannot run code in Excel.
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const header = ["Date", "Name", "Phone", "Email", "Source", "Status", "Room", "Check-in", "Check-out", "Guests", "Message", "Notes", "Page"];
  const lines = rows.map((l) =>
    [
      l.createdAt.toISOString().slice(0, 16).replace("T", " "),
      l.name,
      l.phone,
      l.email,
      LEAD_SOURCES[l.source as LeadSource] ?? l.source,
      LEAD_STATUSES[l.status as LeadStatus] ?? l.status,
      l.roomSlug,
      l.checkIn,
      l.checkOut,
      l.guests,
      l.message,
      l.notes,
      l.page,
    ]
      .map(cell)
      .join(",")
  );
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
