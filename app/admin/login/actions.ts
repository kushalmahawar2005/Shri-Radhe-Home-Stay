"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authenticate, createSession } from "@/lib/auth/session";
import { lockedFor, recordFailure, recordSuccess, waitText } from "@/lib/auth/rate-limit";
import { isDbConfigured } from "@/lib/db";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  from: z.string().optional(),
});

export type LoginState = { error?: string };

/** The visitor's IP as the host reports it (Vercel puts the real one first). */
function clientIp(): string | null {
  const h = headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip")?.trim() || null;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  if (!isDbConfigured()) {
    return {
      error:
        "The database is not connected yet. Connect the database and add the first admin account.",
    };
  }

  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    // FormData.get returns null when the optional hidden field is absent.
    // Normalize it before validation so direct visits to /admin/login work.
    from: formData.get("from") ?? undefined,
  });
  if (!parsed.success) {
    return { error: "Enter a valid email address and password." };
  }

  // Too many wrong passwords: refuse before the password is even checked.
  const keys = { email: parsed.data.email, ip: clientIp() };
  const wait = await lockedFor(keys);
  if (wait > 0) {
    return { error: `Too many wrong attempts. Try again in ${waitText(wait)}.` };
  }

  let session;
  try {
    session = await authenticate(parsed.data.email, parsed.data.password);
  } catch {
    return { error: "Something went wrong. Please try again in a moment." };
  }
  if (!session) {
    await recordFailure(keys);
    // A short pause on every wrong password makes guessing slow as well as limited.
    await sleep(600);
    const nowLocked = await lockedFor(keys);
    if (nowLocked > 0) {
      return { error: `Too many wrong attempts. Try again in ${waitText(nowLocked)}.` };
    }
    return { error: "The email or password is incorrect." };
  }

  await recordSuccess(keys);
  await createSession(session);

  // Only allow redirects back into the admin area.
  const from = parsed.data.from;
  const dest = from && from.startsWith("/admin") ? from : "/admin";
  redirect(dest);
}
