"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Select } from "@/components/admin/select";
import { cn } from "@/lib/utils";

type RoomOption = { id: number; name: string };

/** Room switcher: a dropdown on phones, a row of pills on larger screens. */
export function RoomPicker({ rooms, selectedId, basePath = "/admin/availability" }: { rooms: RoomOption[]; selectedId: number; basePath?: string }) {
  const router = useRouter();
  return (
    <>
      <Select
        label="Choose a room"
        value={String(selectedId)}
        onValueChange={(v) => router.push(`${basePath}?room=${v}`)}
        options={rooms.map((r) => ({ value: String(r.id), label: r.name }))}
        className="h-11 w-full text-[15px] sm:hidden"
      />
      <nav aria-label="Rooms" className="hidden flex-wrap gap-1 rounded-2xl border border-ink/[0.08] bg-white p-1 sm:inline-flex">
        {rooms.map((room) => (
          <Link
            key={room.id}
            href={`${basePath}?room=${room.id}`}
            aria-current={room.id === selectedId ? "page" : undefined}
            className={cn(
              "rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
              room.id === selectedId ? "bg-emerald text-cream-light" : "text-ink/70 hover:bg-cream hover:text-ink"
            )}
          >
            {room.name}
          </Link>
        ))}
      </nav>
    </>
  );
}
