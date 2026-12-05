"use client";

import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Loader2, Plus } from "lucide-react";
import {
  addGalleryAction,
  type GalleryState,
} from "@/app/admin/(panel)/gallery/actions";
import { GalleryField } from "@/components/admin/uploader";

function SubmitBtn({ count }: { count: number }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || count === 0}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald px-4 text-sm font-semibold text-white transition hover:bg-emerald-dark disabled:opacity-60 sm:w-fit"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
      {count > 1 ? `Add ${count} photos to website` : "Add photo to website"}
    </button>
  );
}

export function GalleryAddForm({
  rooms,
}: {
  rooms: { id: number; name: string; published: boolean }[];
}) {
  const [state, formAction] = useFormState<GalleryState, FormData>(
    addGalleryAction,
    {}
  );
  const [srcs, setSrcs] = useState<string[]>([]);

  useEffect(() => {
    if (state.ok) setSrcs([]);
  }, [state]);

  const field =
    "w-full rounded-xl border border-gold/40 bg-white px-3 py-3 text-base text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-sm";

  if (!rooms.length) {
    return <p className="text-sm text-ink/75">Add a room first; photos are shown under their room.</p>;
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="srcs" value={JSON.stringify(srcs)} />

      <label className="text-sm font-medium text-ink/80 sm:max-w-sm">
        Room
        <select name="roomId" className={`mt-1 ${field}`} defaultValue={rooms[0].id}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
              {room.published ? "" : " (hidden)"}
            </option>
          ))}
        </select>
      </label>

      <GalleryField value={srcs} onChange={setSrcs} label="Photos (you can pick several at once)" />

      {state.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}

      <div>
        <SubmitBtn count={srcs.length} />
      </div>
      {state.ok ? (
        <p role="status" className="rounded-xl bg-emerald/10 px-3 py-2 text-sm font-medium text-emerald">
          {state.added === 1 ? "Photo added" : `${state.added} photos added`} to the room page and the gallery.
        </p>
      ) : null}
    </form>
  );
}
