"use client";

import { useRef, useState } from "react";
import { UploadCloud, X, Loader2, ImageIcon } from "lucide-react";

/** The live server accepts at most ~4.5 MB per request; stay safely under it. */
const MAX_UPLOAD = 4 * 1024 * 1024;
/** Longest side kept for website photos: sharp on any screen, still light. */
const MAX_SIDE = 2400;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    img.src = url;
  });
}

/**
 * Phone photos are often 5-10 MB, which the server refuses. Large photos are
 * resized in the browser first (an <img> keeps the phone's rotation). JPEG and
 * WebP become JPEG; PNG stays PNG so a transparent logo keeps its transparency.
 */
async function shrink(file: File): Promise<File> {
  const photo = file.type === "image/jpeg" || file.type === "image/webp";
  if (!(photo && file.size > 1.5 * 1024 * 1024) && file.size <= MAX_UPLOAD) return file;
  try {
    const img = await loadImage(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
    if (!blob || blob.type !== type || blob.size >= file.size) return file;
    const name = type === "image/jpeg" ? file.name.replace(/\.[^.]+$/, "") + ".jpg" : file.name;
    return new File([blob], name, { type });
  } catch {
    return file;
  }
}

async function uploadFile(original: File): Promise<string> {
  const file = await shrink(original);
  if (file.size > MAX_UPLOAD) {
    throw new Error("This photo is too large to upload (over 4 MB). Please choose a smaller photo.");
  }
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (res.status === 413) throw new Error("This photo is too large to upload. Please choose a smaller photo.");
  if (res.status === 401) throw new Error("You were signed out. Please sign in again and retry.");
  if (!res.ok) throw new Error(data.error || "Photo could not be uploaded. Please try again.");
  return data.url as string;
}

/* ── Single image field ─────────────────────────────────────────────── */
export function ImageField({
  value,
  onChange,
  label = "Image",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
    try {
      const url = await uploadFile(file);
      onChange(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink/80">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="relative h-28 w-full max-w-48 shrink-0 overflow-hidden rounded-xl border border-gold/30 bg-cream">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink/30">
              <ImageIcon className="h-6 w-6" />
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col items-start gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald/40 px-3 py-2 text-sm font-medium text-emerald transition hover:bg-emerald/10 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            {busy ? "Uploading…" : value ? "Change photo" : "Choose photo"}
          </button>
          <input
            type="text"
            inputMode="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} URL`}
            placeholder="Or paste a photo link"
            className="w-full max-w-full rounded-lg border border-gold/40 bg-white px-3 py-2.5 text-sm text-ink sm:w-72"
          />
        </div>
      </div>
      {error ? <p role="alert" className="mt-1 text-sm text-red-600">{error}</p> : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* ── Multiple images (gallery strip) ────────────────────────────────── */
export function GalleryField({
  value,
  onChange,
  label = "Gallery images",
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList) {
    setBusy(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        urls.push(await uploadFile(file));
      }
      onChange([...value, ...urls]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink/80">{label}</span>
      {/* Three across on phones, filling the width; fixed tiles from tablet up. */}
      <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-3">
        {value.map((url, i) => (
          <div
            key={`${url}-${i}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-gold/30 sm:aspect-auto sm:h-20 sm:w-28"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute right-0.5 top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white shadow transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
              aria-label={`Remove photo ${i + 1}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gold/40 text-xs text-ink/75 transition hover:border-emerald/50 hover:text-emerald disabled:opacity-60 sm:aspect-auto sm:h-20 sm:w-28"
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <UploadCloud className="h-5 w-5" />
          )}
          Add photo
        </button>
      </div>
      {error ? <p role="alert" className="mt-1 text-sm text-red-600">{error}</p> : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
