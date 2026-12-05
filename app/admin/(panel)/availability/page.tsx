import Link from "next/link";
import { Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { listRooms, getRoomBlocks } from "@/lib/db/queries";
import { AvailabilityManager } from "@/components/admin/availability-manager";
import { RoomPicker } from "@/components/admin/room-picker";
import { deleteBlockAction } from "./actions";
import { ConfirmButton } from "@/components/admin/confirm-button";

function fmtDate(d: string) {
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/** "5 Nov (1 night)" or "5 Nov – 7 Nov (3 nights)" — checkOut is the morning they leave. */
function stayLabel(checkIn: string, checkOut: string) {
  const nights = Math.round((new Date(`${checkOut}T00:00:00`).getTime() - new Date(`${checkIn}T00:00:00`).getTime()) / 86_400_000);
  const last = new Date(`${checkOut}T00:00:00`);
  last.setDate(last.getDate() - 1);
  const lastKey = `${last.getFullYear()}-${String(last.getMonth() + 1).padStart(2, "0")}-${String(last.getDate()).padStart(2, "0")}`;
  const range = nights <= 1 ? fmtDate(checkIn) : `${fmtDate(checkIn)} – ${fmtDate(lastKey)}`;
  return `${range} (${nights} night${nights === 1 ? "" : "s"})`;
}

export default async function AvailabilityPage({ searchParams }: { searchParams: { room?: string } }) {
  const rooms = await listRooms();

  if (rooms.length === 0) {
    return (
      <div>
        <h1 className="font-serif text-2xl font-bold text-ink">Availability</h1>
        <p className="mt-4 rounded-2xl border border-gold/25 bg-cream-light p-8 text-center text-sm text-ink/75">Add a room first. Then you can manage its available dates here.</p>
        <Link href="/admin/rooms/new" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-emerald px-4 text-sm font-semibold text-white">Add a room</Link>
      </div>
    );
  }

  const selectedId = searchParams.room ? Number(searchParams.room) : rooms[0].id;
  const selected = rooms.find((room) => room.id === selectedId) ?? rooms[0];
  const blocks = await getRoomBlocks(selected.id);
  const todayKey = new Date().toISOString().slice(0, 10);
  const upcoming = blocks.filter((block) => block.checkOut > todayKey);

  return (
    <div className="space-y-4">
      <PageHeader title="Availability" description="Close a room for dates when it is full, under repair or used by family." />
      <RoomPicker rooms={rooms.map(({ id, name }) => ({ id, name }))} selectedId={selected.id} />

      <div>
        <AvailabilityManager
          key={selected.id}
          roomId={selected.id}
          roomName={selected.name}
          ranges={blocks.map((block) => ({ id: block.id, checkIn: block.checkIn, checkOut: block.checkOut, kind: block.kind, notes: block.notes }))}
        />
      </div>

      <section className="rounded-2xl border border-ink/[0.08] bg-white p-4 sm:p-5">
        <h2 className="font-sans text-[15px] font-semibold text-ink">Coming up for {selected.name}</h2>
        {upcoming.length === 0 ? (
          <p className="mt-3 rounded-xl bg-cream/70 px-3.5 py-4 text-sm text-ink/60">Nothing booked or closed. The room is free on all dates.</p>
        ) : (
          <ul className="mt-2 divide-y divide-ink/[0.07]">
            {upcoming.map((block) => (
              <li key={block.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${block.kind === "block" ? "bg-[#C2412F]" : "bg-amber-400"}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{stayLabel(block.checkIn, block.checkOut)}</p>
                    <p className="truncate text-xs text-ink/60">
                      {block.kind === "block" ? (block.notes && block.notes !== "Blocked" && block.notes !== "Not available" ? `Closed · ${block.notes}` : "Closed") : `Guest: ${block.guestName || "booking"}`}
                    </p>
                  </div>
                </div>
                {block.kind === "block" ? (
                  <form action={deleteBlockAction}>
                    <input type="hidden" name="id" value={block.id} />
                    <ConfirmButton message={`Open ${selected.name} again for ${stayLabel(block.checkIn, block.checkOut)}?`} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink hover:bg-cream">
                      <Trash2 className="h-4 w-4" /><span className="hidden sm:inline">Open again</span>
                    </ConfirmButton>
                  </form>
                ) : <Link href="/admin/bookings?status=upcoming" className="inline-flex h-9 items-center rounded-full px-3 text-sm font-semibold text-ink hover:bg-cream">View</Link>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
