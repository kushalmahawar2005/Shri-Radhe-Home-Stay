import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isDbConfigured } from "@/lib/db";
import { deviceOf, isBot, recordEvent, recordPageView, sourceOf, visitorHash } from "@/lib/analytics";
import { allowHit } from "@/lib/auth/rate-limit";

/**
 * Receives page views and button clicks from the site (sent with
 * navigator.sendBeacon). Always answers 204 so the page never waits or errors.
 */
const schema = z.object({
  t: z.enum(["view", "whatsapp_click", "call_click", "popup_shown", "popup_closed"]),
  p: z.string().max(300),
  r: z.string().max(500).optional().default(""),
  u: z.string().max(100).optional().default(""),
});

const done = () => new NextResponse(null, { status: 204 });

export async function POST(req: NextRequest) {
  if (!isDbConfigured()) return done();
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua)) return done();

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(JSON.parse(await req.text()));
  } catch {
    return done();
  }
  // Only the public site is counted.
  const path = body.p.split("?")[0] || "/";
  if (!path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api")) return done();

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const visitor = visitorHash(ip, ua);

  try {
    // At most 300 hits per visitor an hour, so a script cannot flood the table.
    if (!(await allowHit(`track:${visitor}`, 300, 60))) return done();
    if (body.t === "view") {
      // The referrer only counts when it is another site.
      const ownHost = req.headers.get("host") ?? "";
      const referrer = body.r && !body.r.includes(ownHost) ? body.r : "";
      const { source, host } = sourceOf(referrer, body.u);
      const city = req.headers.get("x-vercel-ip-city");
      await recordPageView({
        path,
        visitor,
        source,
        referrer: host,
        device: deviceOf(ua),
        country: req.headers.get("x-vercel-ip-country") ?? "",
        city: city ? decodeURIComponent(city) : "",
      });
    } else {
      await recordEvent({ type: body.t, path, visitor });
    }
  } catch (err) {
    console.error("[track]", err);
  }
  return done();
}
