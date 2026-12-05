/**
 * Brute-force protection for the admin sign-in.
 *
 * Failed sign-ins are counted per email address and per IP address in the
 * `login_attempts` table, so the count holds across every server instance.
 * Too many failures inside the window lock that key out for a while; the
 * password is not even checked during a lockout.
 *
 * If the table is missing (migration not run yet) or the database errors,
 * a per-instance in-memory counter takes over, so sign-in keeps working and
 * is still slowed down.
 */
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

/** Failures allowed per email address before it is locked. */
const EMAIL_LIMIT = 5;
/** Failures allowed per IP address (several emails from one place) before it is locked. */
const IP_LIMIT = 20;
/** Failures older than this no longer count. */
const WINDOW_MIN = 15;
/** How long a locked key stays locked. */
const LOCK_MIN = 15;

export type LoginKeys = { email: string; ip: string | null };

function keysFor({ email, ip }: LoginKeys) {
  const keys = [{ key: `email:${email.toLowerCase().trim()}`, limit: EMAIL_LIMIT }];
  if (ip) keys.push({ key: `ip:${ip}`, limit: IP_LIMIT });
  return keys;
}

/* ── In-memory fallback ───────────────────────────────────────────────── */

type Entry = { failures: number; firstAt: number; lockedUntil: number };
const memory = new Map<string, Entry>();
let warned = false;
function fallback(err: unknown) {
  if (!warned) {
    warned = true;
    console.warn("[login rate limit] using in-memory counter; run `npm run db:migrate`.", err);
  }
}

function memoryLockedFor(key: string, now: number) {
  const e = memory.get(key);
  return e && e.lockedUntil > now ? e.lockedUntil - now : 0;
}

function memoryFail(key: string, limit: number, now: number) {
  const e = memory.get(key);
  const fresh = !e || now - e.firstAt > WINDOW_MIN * 60_000;
  const next: Entry = fresh ? { failures: 1, firstAt: now, lockedUntil: 0 } : { ...e, failures: e.failures + 1 };
  if (next.failures >= limit) next.lockedUntil = now + LOCK_MIN * 60_000;
  memory.set(key, next);
  // Keep the map small on a long-lived instance.
  if (memory.size > 5000) {
    for (const [k, v] of memory) if (v.lockedUntil < now && now - v.firstAt > WINDOW_MIN * 60_000) memory.delete(k);
  }
}

/* ── Public API ───────────────────────────────────────────────────────── */

/** Milliseconds until sign-in is allowed again for these keys, or 0 if it is allowed now. */
export async function lockedFor(input: LoginKeys): Promise<number> {
  const keys = keysFor(input).map((k) => k.key);
  try {
    const rows = await db.execute<{ ms: number | string | null }>(sql`
      select greatest(0, extract(epoch from (max(locked_until) - now())) * 1000) as ms
      from login_attempts
      where key in (${sql.join(keys.map((k) => sql`${k}`), sql`, `)}) and locked_until > now()
    `);
    return Math.ceil(Number(rows.rows[0]?.ms ?? 0));
  } catch (err) {
    fallback(err);
    const now = Date.now();
    return Math.max(0, ...keys.map((k) => memoryLockedFor(k, now)));
  }
}

/** Counts one failed sign-in against the email and the IP, locking any key that reaches its limit. */
export async function recordFailure(input: LoginKeys): Promise<void> {
  const window = `${WINDOW_MIN} minutes`;
  const lock = `${LOCK_MIN} minutes`;
  for (const { key, limit } of keysFor(input)) {
    try {
      await db.execute(sql`
        insert into login_attempts as a (key, failures, first_at, locked_until)
        values (${key}, 1, now(), case when 1 >= ${limit} then now() + ${lock}::interval end)
        on conflict (key) do update set
          failures   = case when a.first_at < now() - ${window}::interval then 1 else a.failures + 1 end,
          first_at   = case when a.first_at < now() - ${window}::interval then now() else a.first_at end,
          locked_until = case
            when (case when a.first_at < now() - ${window}::interval then 1 else a.failures + 1 end) >= ${limit}
              then now() + ${lock}::interval
            else a.locked_until
          end
      `);
    } catch (err) {
      fallback(err);
      memoryFail(key, limit, Date.now());
    }
  }
}

/** A correct password clears the email's count (the IP's count is left to expire). */
export async function recordSuccess(input: LoginKeys): Promise<void> {
  const key = keysFor(input)[0].key;
  memory.delete(key);
  try {
    await db.execute(sql`delete from login_attempts where key = ${key}`);
  } catch (err) {
    fallback(err);
  }
}

/** "3 minutes" style wording for the lockout message. */
export function waitText(ms: number) {
  const min = Math.max(1, Math.ceil(ms / 60_000));
  return `${min} minute${min === 1 ? "" : "s"}`;
}

/**
 * General-purpose limiter for public forms (leads, tracking): true while `key`
 * has been hit fewer than `limit` times in the last `windowMin` minutes.
 * Shares the login_attempts table; on any database error it allows the hit.
 */
export async function allowHit(key: string, limit: number, windowMin: number): Promise<boolean> {
  const window = `${windowMin} minutes`;
  try {
    const rows = await db.execute<{ failures: number }>(sql`
      insert into login_attempts as a (key, failures, first_at)
      values (${key}, 1, now())
      on conflict (key) do update set
        failures = case when a.first_at < now() - ${window}::interval then 1 else a.failures + 1 end,
        first_at = case when a.first_at < now() - ${window}::interval then now() else a.first_at end
      returning failures
    `);
    return Number(rows.rows[0]?.failures ?? 0) <= limit;
  } catch (err) {
    fallback(err);
    return true;
  }
}
