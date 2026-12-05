import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getSession } from "@/lib/auth/session";

export const runtime = "nodejs";

// Vercel refuses request bodies over 4.5 MB; the admin pickers shrink big
// photos in the browser to stay under this.
const MAX_BYTES = 4.5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/**
 * Authenticated image upload → Vercel Blob. Returns { url }.
 * Used by the admin photo pickers (rooms, gallery, content).
 */
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Either a classic read/write token or a Vercel OIDC-connected Blob store.
  const blobConfigured = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN) || process.env.VERCEL,
  );
  if (!blobConfigured) {
    return NextResponse.json(
      {
        error:
          "Photo storage is not connected yet. Connect the storage service before uploading photos.",
      },
      { status: 500 }
    );
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP or AVIF images are allowed." },
      { status: 400 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "This photo is too large (over 4 MB). Please choose a smaller photo." },
      { status: 400 }
    );
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
  try {
    const blob = await put(`uploads/${safeName}`, file, {
      access: "public",
      addRandomSuffix: true,
      contentType: file.type,
    });
    return NextResponse.json({ url: blob.url });
  } catch (err) {
    console.error("Blob upload failed:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
