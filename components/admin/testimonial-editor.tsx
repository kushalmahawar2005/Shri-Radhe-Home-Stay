"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Loader2, Save, Plus, Trash2 } from "lucide-react";
import { saveTestimonialsAction, type ContentState } from "@/app/admin/(panel)/content/actions";
import { FormAlert } from "@/components/admin/form-alert";

type Testimonial = { quote: string; author: string; location: string; rating: number };
const field = "w-full rounded-xl border border-gold/40 bg-white px-3 py-3 text-base text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-sm";

function SaveButton() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald px-5 text-sm font-semibold text-white disabled:opacity-60 sm:w-fit">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{pending ? "Saving…" : "Save reviews"}</button>;
}

export function TestimonialEditor({ initial, version }: { initial: Testimonial[]; version?: string }) {
  const [state, formAction] = useFormState<ContentState, FormData>(saveTestimonialsAction, {});
  const [openedVersion] = useState(version);
  const [items, setItems] = useState<Testimonial[]>(initial);
  function update(index: number, key: keyof Testimonial, value: string | number) {
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="testimonials" value={JSON.stringify(items)} />
      <input type="hidden" name="version" value={state.version ?? openedVersion ?? ""} />
      {items.length === 0 ? <p className="rounded-xl bg-cream-light p-4 text-sm text-ink/75">No guest reviews added yet.</p> : null}
      {items.map((item, index) => (
        <div key={index} className="rounded-xl border border-gold/20 bg-cream-light p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink/75">Review {index + 1}</span>
            <button type="button" onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="-mr-1 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-red-700 hover:bg-red-50" aria-label={`Remove review ${index + 1}`}><Trash2 className="h-4 w-4" />Remove</button>
          </div>
          <div className="space-y-2">
            <textarea value={item.quote} onChange={(event) => update(index, "quote", event.target.value)} placeholder="Guest review" aria-label={`Review ${index + 1}`} rows={4} className={`${field} resize-y`} />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <input value={item.author} onChange={(event) => update(index, "author", event.target.value)} placeholder="Guest name" aria-label={`Guest name ${index + 1}`} className={field} />
              <input value={item.location} onChange={(event) => update(index, "location", event.target.value)} placeholder="Location" aria-label={`Location ${index + 1}`} className={field} />
              <select value={item.rating} onChange={(event) => update(index, "rating", Number(event.target.value))} aria-label={`Rating ${index + 1}`} className={`${field} col-span-2 sm:col-span-1`}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{"★".repeat(rating)} {rating} star{rating === 1 ? "" : "s"}</option>)}</select>
            </div>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => setItems((current) => [...current, { quote: "", author: "", location: "", rating: 5 }])} className="inline-flex min-h-11 w-fit items-center gap-1 rounded-lg border border-emerald/40 px-3 text-sm font-medium text-emerald hover:bg-emerald/10"><Plus className="h-4 w-4" />Add a review</button>
      <FormAlert error={state.error} stale={state.stale} />
      {state.ok ? <p role="status" className="rounded-lg bg-emerald/10 px-4 py-3 text-sm text-emerald">Reviews saved. Your website is updated.</p> : null}
      <SaveButton />
    </form>
  );
}
