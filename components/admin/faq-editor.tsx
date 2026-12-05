"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Loader2, Save, Plus, Trash2 } from "lucide-react";
import { saveFaqsAction, type ContentState } from "@/app/admin/(panel)/content/actions";
import { FormAlert } from "@/components/admin/form-alert";

type Faq = { q: string; a: string };
const field = "w-full rounded-xl border border-gold/40 bg-white px-3 py-3 text-base text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-sm";

function SaveButton() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald px-5 text-sm font-semibold text-white disabled:opacity-60 sm:w-fit">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{pending ? "Saving…" : "Save FAQs"}</button>;
}

export function FaqEditor({ initial, version }: { initial: Faq[]; version?: string }) {
  const [state, formAction] = useFormState<ContentState, FormData>(saveFaqsAction, {});
  const [openedVersion] = useState(version);
  const [items, setItems] = useState<Faq[]>(initial);
  function update(index: number, key: keyof Faq, value: string) {
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="faqs" value={JSON.stringify(items)} />
      <input type="hidden" name="version" value={state.version ?? openedVersion ?? ""} />
      {items.length === 0 ? <p className="rounded-xl bg-cream-light p-4 text-sm text-ink/75">No FAQs added yet. Add a question guests often ask.</p> : null}
      {items.map((item, index) => (
        <div key={index} className="rounded-xl border border-gold/20 bg-cream-light p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink/75">Question {index + 1}</span>
            <button type="button" onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="-mr-1 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-red-700 hover:bg-red-50" aria-label={`Remove question ${index + 1}`}><Trash2 className="h-4 w-4" />Remove</button>
          </div>
          <div className="space-y-2">
            <textarea value={item.q} onChange={(event) => update(index, "q", event.target.value)} placeholder="Question" aria-label={`Question ${index + 1}`} rows={2} className={`${field} resize-y font-medium`} />
            <textarea value={item.a} onChange={(event) => update(index, "a", event.target.value)} placeholder="Answer" aria-label={`Answer ${index + 1}`} rows={5} className={`${field} resize-y`} />
          </div>
        </div>
      ))}
      <button type="button" onClick={() => setItems((current) => [...current, { q: "", a: "" }])} className="inline-flex min-h-11 w-fit items-center gap-1 rounded-lg border border-emerald/40 px-3 text-sm font-medium text-emerald hover:bg-emerald/10"><Plus className="h-4 w-4" />Add a question</button>
      <FormAlert error={state.error} stale={state.stale} />
      {state.ok ? <p role="status" className="rounded-lg bg-emerald/10 px-4 py-3 text-sm text-emerald">FAQs saved. Your website is updated.</p> : null}
      <SaveButton />
    </form>
  );
}
