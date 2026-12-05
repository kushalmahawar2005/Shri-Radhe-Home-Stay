import Image from "next/image";
import Link from "next/link";
import { Trash2, Images, Pencil, Star, EyeOff } from "lucide-react";
import { listGallery, listRooms } from "@/lib/db/queries";
import { roomPhotos, slugOf } from "@/lib/content-store";
import { GalleryAddForm } from "@/components/admin/gallery-add-form";
import { deleteGalleryAction, removeRoomPhotoAction } from "./actions";
import { ConfirmButton } from "@/components/admin/confirm-button";

const anchor = (id: number) => `room-${id}`;

export default async function GalleryPage() {
  const [rooms, rows] = await Promise.all([listRooms(), listGallery()]);

  // Each room shows its own photos (main photo first), under its current name.
  const sections = rooms.map((room) => ({
    room,
    photos: roomPhotos(room).map((src) => ({ src, main: src === room.image })),
  }));
  // Older photos filed under a room's name join that room; anything else is listed apart.
  const roomByKey = new Map<string, (typeof sections)[number]>();
  for (const section of sections) {
    roomByKey.set(section.room.slug, section);
    roomByKey.set(slugOf(section.room.name), section);
  }
  const others: typeof rows = [];
  for (const row of rows) {
    const section = roomByKey.get(slugOf(row.category));
    if (!section) others.push(row);
    else if (!section.photos.some((p) => p.src === row.src)) section.photos.push({ src: row.src, main: false });
  }
  const total = sections.reduce((n, s) => n + s.photos.length, 0) + others.length;

  return (
    <div>
      <p className="text-sm font-semibold text-emerald">Your website photos</p>
      <h1 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">Photos</h1>
      <p className="mt-1 text-sm text-ink/75">
        Each room&apos;s photos show on its room page and in the gallery, under the room&apos;s current name.
      </p>

      <section className="mt-5 rounded-2xl border border-gold/25 bg-cream-light p-4 sm:p-5">
        <h2 className="mb-4 font-serif text-lg font-semibold text-emerald">Add photos to a room</h2>
        <GalleryAddForm rooms={rooms.map(({ id, name, published }) => ({ id, name, published }))} />
      </section>

      <div className="mt-7 flex items-center justify-between gap-3">
        <h2 className="font-serif text-lg font-semibold text-ink">Website photos</h2>
        <span className="rounded-full bg-cream-light px-3 py-1 text-sm text-ink/75">{total} total</span>
      </div>

      {sections.length > 1 ? (
        <nav aria-label="Jump to a room" className="mt-3 flex flex-wrap gap-2">
          {sections.map(({ room, photos }) => (
            <a key={room.id} href={`#${anchor(room.id)}`} className="inline-flex min-h-9 items-center rounded-full border border-gold/35 bg-cream-light px-3 text-sm text-ink/80 hover:border-emerald/50 hover:text-emerald">
              {room.name} <span className="ml-1.5 text-ink/60">{photos.length}</span>
            </a>
          ))}
        </nav>
      ) : null}

      {total === 0 ? (
        <div className="mt-3 rounded-2xl border border-gold/25 bg-cream-light p-8 text-center">
          <Images className="mx-auto h-9 w-9 text-emerald/60" />
          <p className="mt-3 font-semibold text-ink">No photos added yet</p>
          <p className="mt-1 text-sm text-ink/75">Upload a photo above to get started.</p>
        </div>
      ) : null}

      {sections.map(({ room, photos }) => (
        <section key={room.id} id={anchor(room.id)} className="mt-6 scroll-mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-ink">
              {room.name}
              {room.published ? null : (
                <span className="inline-flex items-center gap-1 rounded-full bg-ink/10 px-2 py-0.5 font-sans text-xs font-semibold text-ink/75">
                  <EyeOff className="h-3 w-3" /> Hidden from website
                </span>
              )}
            </h3>
            <Link href={`/admin/rooms/${room.id}/edit`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-emerald hover:bg-emerald/10">
              <Pencil className="h-4 w-4" /> Edit room
            </Link>
          </div>
          {photos.length === 0 ? (
            <p className="mt-2 rounded-xl border border-dashed border-gold/40 p-4 text-sm text-ink/75">No photos yet. Add some above.</p>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map(({ src, main }) => (
                <figure key={src} className="overflow-hidden rounded-2xl border border-gold/25 bg-cream-light">
                  <div className="relative aspect-[4/3] overflow-hidden bg-cream">
                    {/* Small optimised thumbnails: a room can have many photos. */}
                    <Image src={src} alt={`${room.name} photo`} fill sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 240px" className="object-cover" />
                    {main ? (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald px-2 py-0.5 text-xs font-semibold text-white">
                        <Star className="h-3 w-3" /> Main photo
                      </span>
                    ) : null}
                  </div>
                  <figcaption className="flex min-h-12 items-center justify-between gap-2 px-2.5 py-1.5">
                    {main ? (
                      <Link href={`/admin/rooms/${room.id}/edit`} className="text-xs text-ink/75 underline underline-offset-2 hover:text-emerald">
                        Change in Edit room
                      </Link>
                    ) : (
                      <>
                        <span className="text-xs text-ink/75">Room photo</span>
                        <form action={removeRoomPhotoAction}>
                          <input type="hidden" name="roomId" value={room.id} />
                          <input type="hidden" name="src" value={src} />
                          <ConfirmButton message={`Remove this photo from ${room.name}? It will disappear from the room page and the gallery.`} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-red-700 hover:bg-red-50" ariaLabel={`Remove photo from ${room.name}`}>
                            <Trash2 className="h-4 w-4" />
                          </ConfirmButton>
                        </form>
                      </>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </section>
      ))}

      {others.length ? (
        <section className="mt-6">
          <h3 className="font-serif text-xl font-bold text-ink">Other photos</h3>
          <p className="mt-0.5 text-sm text-ink/75">Not filed under any room. Each label shows as its own section in the gallery.</p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {others.map((image) => (
              <figure key={image.id} className="overflow-hidden rounded-2xl border border-gold/25 bg-cream-light">
                <div className="relative aspect-[4/3] overflow-hidden bg-cream">
                  <Image src={image.src} alt={image.alt || image.category} fill sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 240px" className="object-cover" />
                </div>
                <figcaption className="flex min-h-12 items-center justify-between gap-2 px-2.5 py-1.5">
                  <span className="min-w-0 truncate text-xs font-medium text-ink/75">{image.category}</span>
                  <form action={deleteGalleryAction}>
                    <input type="hidden" name="id" value={image.id} />
                    <ConfirmButton message="Remove this photo from the website?" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-red-700 hover:bg-red-50" ariaLabel="Remove photo">
                      <Trash2 className="h-4 w-4" />
                    </ConfirmButton>
                  </form>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
