/**
 * Uploads the site's local images and videos in `public/` to Cloudinary and
 * records the resulting URLs in `lib/cloudinary-media.json`
 * ({ "/images/x.webp": "https://res.cloudinary.com/…" }).
 *
 * Skipped by default:
 *   - photos already on Vercel Blob (listed in lib/blob-images.json) — pass
 *     `--all` to upload those too;
 *   - favicons and admin-app PWA icons, which browsers must load from the
 *     site's own origin.
 *
 * Credentials come from `.env.local` / `.env`: either
 *   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
 * or CLOUDINARY_CLOUD_NAME + CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET.
 *
 * Re-running is safe: paths already in the map are skipped, and Cloudinary is
 * asked not to overwrite an existing asset. `--dry-run` lists what would be
 * uploaded without uploading anything.
 *
 *   npx tsx scripts/upload-media-cloudinary.ts --dry-run
 *   npx tsx scripts/upload-media-cloudinary.ts
 */
import "./load-env";
import { createHash, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const MAP_FILE = path.join(ROOT, "lib/cloudinary-media.json");
const BLOB_MAP_FILE = path.join(ROOT, "lib/blob-images.json");
const BASE_FOLDER = "shri-radhe-villa";

const ALL = process.argv.includes("--all");
const DRY_RUN = process.argv.includes("--dry-run");

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg"]);
const VIDEO_EXT = new Set([".mp4", ".webm", ".mov", ".m4v"]);

// Browsers and the PWA manifest fetch these from the site itself.
const SKIP = [/^\/admin-app\//, /^\/favicon\./, /^\/apple-touch-icon\./, /^\/icon-\d+\./];

// Cloudinary rejects single requests over 100 MB; send big files in 20 MB parts.
const CHUNK_SIZE = 20 * 1024 * 1024;

type Credentials = { cloudName: string; apiKey: string; apiSecret: string };

function credentials(): Credentials {
  const url = process.env.CLOUDINARY_URL;
  if (url) {
    const u = new URL(url);
    return {
      cloudName: u.hostname,
      apiKey: decodeURIComponent(u.username),
      apiSecret: decodeURIComponent(u.password),
    };
  }
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
    return { cloudName: CLOUDINARY_CLOUD_NAME, apiKey: CLOUDINARY_API_KEY, apiSecret: CLOUDINARY_API_SECRET };
  }
  throw new Error(
    "No Cloudinary credentials: set CLOUDINARY_URL, or CLOUDINARY_CLOUD_NAME + CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET, in .env.local",
  );
}

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

/** "/images/Golden Shrinathji.png" → { folder: "shri-radhe-villa/images", publicId: "Golden-Shrinathji" } */
function cloudinaryName(webPath: string) {
  const dir = path.posix.dirname(webPath).replace(/^\/+/, "");
  const stem = path.posix.basename(webPath, path.posix.extname(webPath));
  const clean = (s: string) => s.replace(/\s+/g, "-").replace(/[^A-Za-z0-9_\-/.]/g, "");
  return {
    folder: clean([BASE_FOLDER, dir].filter(Boolean).join("/")),
    publicId: clean(stem),
  };
}

function sign(params: Record<string, string>, secret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + secret).digest("hex");
}

type UploadResult = { secure_url: string; public_id: string; existing?: boolean; error?: { message: string } };

async function upload(file: string, webPath: string, kind: "image" | "video", creds: Credentials) {
  const { folder, publicId } = cloudinaryName(webPath);
  const params: Record<string, string> = {
    folder,
    overwrite: "false",
    public_id: publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const signature = sign(params, creds.apiSecret);
  const endpoint = `https://api.cloudinary.com/v1_1/${creds.cloudName}/${kind}/upload`;
  const bytes = await readFile(file);
  const name = path.basename(file);
  const uploadId = randomUUID();

  let result: UploadResult | undefined;
  for (let start = 0; start < bytes.length; start += CHUNK_SIZE) {
    const end = Math.min(start + CHUNK_SIZE, bytes.length);
    const form = new FormData();
    for (const [k, v] of Object.entries(params)) form.append(k, v);
    form.append("api_key", creds.apiKey);
    form.append("signature", signature);
    form.append("file", new Blob([bytes.subarray(start, end)]), name);

    const headers: Record<string, string> = {};
    if (bytes.length > CHUNK_SIZE) {
      headers["X-Unique-Upload-Id"] = uploadId;
      headers["Content-Range"] = `bytes ${start}-${end - 1}/${bytes.length}`;
    }
    const res = await fetch(endpoint, { method: "POST", body: form, headers });
    result = (await res.json()) as UploadResult;
    if (!res.ok || result.error) {
      throw new Error(`${webPath}: ${result.error?.message ?? `HTTP ${res.status}`}`);
    }
  }
  if (!result?.secure_url) throw new Error(`${webPath}: no URL in Cloudinary response`);
  return result;
}

async function main() {
  const creds = DRY_RUN ? undefined : credentials();

  const map: Record<string, string> = existsSync(MAP_FILE) ? JSON.parse(await readFile(MAP_FILE, "utf8")) : {};
  const onBlob: Record<string, string> =
    !ALL && existsSync(BLOB_MAP_FILE) ? JSON.parse(await readFile(BLOB_MAP_FILE, "utf8")) : {};

  const files = (await walk(PUBLIC_DIR))
    .map((file) => ({ file, webPath: "/" + path.relative(PUBLIC_DIR, file).split(path.sep).join("/") }))
    .map((f) => {
      const ext = path.extname(f.file).toLowerCase();
      const kind = IMAGE_EXT.has(ext) ? "image" : VIDEO_EXT.has(ext) ? "video" : null;
      return { ...f, kind };
    })
    .filter((f): f is typeof f & { kind: "image" | "video" } => f.kind !== null)
    .filter((f) => !SKIP.some((re) => re.test(f.webPath)))
    .filter((f) => !onBlob[f.webPath])
    .sort((a, b) => a.webPath.localeCompare(b.webPath));

  // Two local files must never map to the same Cloudinary asset.
  const seen = new Map<string, string>();
  for (const f of files) {
    const { folder, publicId } = cloudinaryName(f.webPath);
    const id = `${f.kind}:${folder}/${publicId}`;
    const other = seen.get(id);
    if (other) throw new Error(`"${f.webPath}" and "${other}" would both upload as ${id}`);
    seen.set(id, f.webPath);
  }

  const todo = files.filter((f) => !map[f.webPath]);
  console.log(
    `${files.length} media files in scope, ${files.length - todo.length} already on Cloudinary, ${todo.length} to upload`,
  );
  if (DRY_RUN) {
    for (const f of todo) console.log(`  ${f.kind}  ${f.webPath}`);
    return;
  }

  let failed = 0;
  for (const f of todo) {
    try {
      const r = await upload(f.file, f.webPath, f.kind, creds!);
      map[f.webPath] = r.secure_url;
      console.log(`  ✓ ${f.webPath}${r.existing ? " (already existed)" : ""}`);
      // Save after every upload so an interrupted run can resume.
      await writeFile(MAP_FILE, JSON.stringify(map, null, 2) + "\n");
    } catch (err) {
      failed++;
      console.error(`  ✗ ${(err as Error).message}`);
    }
  }

  await writeFile(MAP_FILE, JSON.stringify(map, null, 2) + "\n");
  console.log(`done — ${Object.keys(map).length} files mapped in lib/cloudinary-media.json, ${failed} failed`);
  if (failed) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
