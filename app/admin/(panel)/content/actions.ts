"use server";

import { revalidatePath } from "next/cache";
import { getContentVersion, setContent } from "@/lib/db/queries";

export type ContentState = {
  error?: string;
  ok?: boolean;
  /** Content was changed elsewhere after the form was opened. */
  stale?: boolean;
  /** The saved version, so the same form can be saved again. */
  version?: string;
};

const STALE: ContentState = {
  error:
    "These details were changed from another screen (another phone, tab or computer) after you opened this page. Reload to see the latest, then make your change again. Nothing was saved.",
  stale: true,
};

/** True when the form was opened before the latest save of these blocks. */
async function isStale(formData: FormData, keys: string[]) {
  const sent = String(formData.get("version") ?? "");
  return Boolean(sent) && sent !== (await getContentVersion(keys));
}

function revalidateAll() {
  // Content shows across the whole public site.
  revalidatePath("/", "layout");
}

function s(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

/** Brand basics + contact details (phones, address, social/map links). */
export async function saveBasicsAction(
  _prev: ContentState,
  formData: FormData
): Promise<ContentState> {
  const primary = s(formData, "phonePrimary");
  if (!primary) return { error: "Add a main phone number to continue." };

  const brand = {
    name: s(formData, "name"),
    shortName: s(formData, "shortName"),
    tagline: s(formData, "tagline"),
    description: s(formData, "description"),
    intro: s(formData, "intro"),
    templeWalkTime: s(formData, "templeWalkTime"),
    logo: s(formData, "logo") || null,
  };

  const secondary = s(formData, "phoneSecondary");
  const contact = {
    phones: { primary, secondary },
    address: {
      street: s(formData, "street"),
      city: s(formData, "city"),
      state: s(formData, "state"),
      postalCode: s(formData, "postalCode"),
      country: s(formData, "country") || "IN",
      full: s(formData, "fullAddress"),
      lat: Number(formData.get("lat")) || null,
      lng: Number(formData.get("lng")) || null,
    },
    links: {
      instagram: s(formData, "instagram"),
      instagramHandle: s(formData, "instagramHandle"),
      facebook: s(formData, "facebook"),
      mapsEmbed: s(formData, "mapsEmbed"),
      mapsDirections: s(formData, "mapsDirections"),
    },
  };

  try {
    if (await isStale(formData, ["brand", "contact"])) return STALE;
    await setContent("brand", brand);
    await setContent("contact", contact);
    revalidateAll();
    return { ok: true, version: await getContentVersion(["brand", "contact"]) };
  } catch {
    return { error: "Your changes could not be saved. Please try again." };
  }
}

function jsonOf<T>(formData: FormData, key: string): T[] {
  try {
    const parsed = JSON.parse(String(formData.get(key) ?? "[]"));
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function saveFaqsAction(
  _prev: ContentState,
  formData: FormData
): Promise<ContentState> {
  const faqs = jsonOf<{ q: string; a: string }>(formData, "faqs").filter(
    (f) => f.q?.trim()
  );
  try {
    if (await isStale(formData, ["faqs"])) return STALE;
    await setContent("faqs", faqs);
    revalidateAll();
    return { ok: true, version: await getContentVersion(["faqs"]) };
  } catch {
    return { error: "FAQs could not be saved. Please try again." };
  }
}

export async function saveTestimonialsAction(
  _prev: ContentState,
  formData: FormData
): Promise<ContentState> {
  const items = jsonOf<{
    quote: string;
    author: string;
    location: string;
    rating: number;
  }>(formData, "testimonials").filter((t) => t.quote?.trim());
  try {
    if (await isStale(formData, ["testimonials"])) return STALE;
    await setContent("testimonials", items);
    revalidateAll();
    return { ok: true, version: await getContentVersion(["testimonials"]) };
  } catch {
    return { error: "Reviews could not be saved. Please try again." };
  }
}
