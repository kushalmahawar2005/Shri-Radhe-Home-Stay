"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createRoom,
  updateRoom,
  deleteRoom,
  getRoomById,
  getNextRoomSortOrder,
  listGallery,
  renameGalleryCategory,
  deleteGalleryCategories,
} from "@/lib/db/queries";
import { slugOf } from "@/lib/content-store";

export type RoomFormState = {
  error?: string;
  /** The room was changed elsewhere after this form was opened. */
  stale?: boolean;
};

const STALE_MESSAGE =
  "This room was changed from another screen (another phone, tab or computer) after you opened it. Reload to see the latest details, then make your change again. Nothing was saved.";

const schema = z.object({
  name: z.string().min(1, "Add a room name to continue."),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "The room link can use lowercase letters, numbers, and hyphens only."),
  priceNight: z.string().default(""),
  priceAmount: z.coerce.number().int().nonnegative().optional(),
  price: z.string().default("On Request"),
  guests: z.string().default(""),
  bed: z.string().default(""),
  size: z.string().default(""),
  tagline: z.string().default(""),
  blurb: z.string().default(""),
  alt: z.string().default(""),
});

function jsonArray(v: FormDataEntryValue | null): string[] {
  if (typeof v !== "string") return [];
  try {
    const parsed = JSON.parse(v);
    return Array.isArray(parsed) ? parsed.map((x) => String(x)) : [];
  } catch {
    return [];
  }
}

function revalidatePublic() {
  // Room names, photos and prices appear on nearly every page (the footer
  // lists every room), so refresh the whole site, not a hand-picked list.
  revalidatePath("/", "layout");
}

export async function saveRoomAction(
  _prev: RoomFormState,
  formData: FormData
): Promise<RoomFormState> {
  const idRaw = formData.get("id");
  const id = idRaw ? Number(idRaw) : null;

  const parsed = schema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    priceNight: formData.get("priceNight") ?? "",
    priceAmount: formData.get("priceAmount") || undefined,
    price: formData.get("price") || "On Request",
    guests: formData.get("guests") ?? "",
    bed: formData.get("bed") ?? "",
    size: formData.get("size") ?? "",
    tagline: formData.get("tagline") ?? "",
    blurb: formData.get("blurb") ?? "",
    alt: formData.get("alt") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
  }

  const data = {
    ...parsed.data,
    image: String(formData.get("image") ?? ""),
    features: jsonArray(formData.get("features")),
    amenities: jsonArray(formData.get("amenities")),
    highlights: jsonArray(formData.get("highlights")),
    gallery: jsonArray(formData.get("gallery")),
    published: formData.get("published") === "on",
  };

  try {
    if (id) {
      const before = await getRoomById(id);
      if (!before) return { error: "This room no longer exists. Go back to Rooms and refresh." };
      // Refuse to save over a newer version: an old open page would otherwise
      // quietly put back the old name, price or photos.
      const version = String(formData.get("version") ?? "");
      if (version && version !== before.updatedAt.toISOString()) return { error: STALE_MESSAGE, stale: true };
      const renamed = before.name !== data.name ? before.name : null;
      // The photo description usually names the room; follow the new name.
      if (renamed && data.alt.includes(renamed)) data.alt = data.alt.split(renamed).join(data.name);
      await updateRoom(id, data);
      // Gallery photos are filed under the room's name; move them to the new one.
      if (renamed) await renameGalleryCategory(renamed, data.name);
    } else {
      const sortOrder = await getNextRoomSortOrder();
      await createRoom({ ...data, sortOrder });
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("unique") || msg.includes("duplicate")) {
      return { error: "This room link is already in use. Please choose another one." };
    }
    return { error: "This room could not be saved. Please try again." };
  }

  revalidatePublic();
  redirect("/admin/rooms?saved=1");
}

export async function deleteRoomAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const room = await getRoomById(id);
  await deleteRoom(id);
  if (room) {
    // Drop the gallery photos filed under this room, so they don't linger as
    // a section of their own on the gallery page.
    const keys = new Set([room.slug, slugOf(room.name)]);
    const rows = await listGallery();
    await deleteGalleryCategories(
      Array.from(new Set(rows.map((r) => r.category).filter((c) => keys.has(slugOf(c)))))
    );
  }
  revalidatePublic();
}
