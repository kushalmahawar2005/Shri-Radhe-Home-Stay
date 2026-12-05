"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/session";
import { deleteLead, updateLead, type LeadStatus } from "@/lib/leads";

const status = z.enum(["new", "contacted", "converted", "lost"]);

function refresh() {
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function setLeadStatus(id: number, next: LeadStatus) {
  await requireAdmin();
  await updateLead(id, { status: status.parse(next) });
  refresh();
}

export async function saveLeadNotes(id: number, notes: string) {
  await requireAdmin();
  await updateLead(id, { notes: notes.slice(0, 2000) });
  refresh();
}

export async function removeLead(id: number) {
  await requireAdmin();
  await deleteLead(id);
  refresh();
}
