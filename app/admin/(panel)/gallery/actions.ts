"use server";

import { revalidatePath } from "next/cache";
import {
  deleteGalleryBySrc,
  deleteGalleryImage,
  getRoomById,
  updateRoom,
} from "@/lib/db/queries";
import { roomPhotos } from "@/lib/content-store";

export type GalleryState = { error?: string; ok?: boolean; added?: number };

function revalidate() {
  // Room photos show on the gallery, the room pages, the home page and more.
  revalidatePath("/", "layout");
}

function srcList(value: FormDataEntryValue | null): string[] {
  try {
    const parsed = JSON.parse(String(value ?? "[]"));
    return Array.isArray(parsed) ? parsed.map(String).map((s) => s.trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

/**
 * Adds photos to a room. A room's photos live on the room itself, so they
 * appear on its room page and in its gallery section together.
 */
export async function addGalleryAction(
  _prev: GalleryState,
  formData: FormData
): Promise<GalleryState> {
  const roomId = Number(formData.get("roomId"));
  const srcs = srcList(formData.get("srcs"));
  if (!roomId) return { error: "Choose the room these photos belong to." };
  if (!srcs.length) return { error: "Choose a photo before adding it." };
  try {
    const room = await getRoomById(roomId);
    if (!room) return { error: "This room no longer exists. Refresh the page and try again." };
    const have = new Set(roomPhotos(room));
    const fresh = Array.from(new Set(srcs)).filter((src) => !have.has(src));
    if (!fresh.length) return { error: "These photos are already in this room." };
    await updateRoom(roomId, {
      gallery: [...room.gallery, ...fresh],
      // A room without a main photo takes the first one added.
      ...(room.image ? {} : { image: fresh[0] }),
    });
    revalidate();
    return { ok: true, added: fresh.length };
  } catch {
    return { error: "The photos could not be added. Please try again." };
  }
}

/** Removes a photo from a room (its room page and the gallery). */
export async function removeRoomPhotoAction(formData: FormData) {
  const roomId = Number(formData.get("roomId"));
  const src = String(formData.get("src") || "");
  if (!roomId || !src) return;
  const room = await getRoomById(roomId);
  // The main photo is changed from the room's own page, never just removed.
  if (!room || room.image === src) return;
  await updateRoom(roomId, { gallery: room.gallery.filter((g) => g !== src) });
  await deleteGalleryBySrc(src);
  revalidate();
}

/** Removes a photo that is not filed under any room. */
export async function deleteGalleryAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (id) {
    await deleteGalleryImage(id);
    revalidate();
  }
}
