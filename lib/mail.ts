/**
 * Booking and enquiry emails, sent through Gmail (or any SMTP server) with
 * Nodemailer.
 *
 * Env:
 *   SMTP_USER   the Gmail address that sends the mail
 *   SMTP_PASS   its 16-character Google App Password (not the account password)
 *   OWNER_EMAIL where new bookings and enquiries go (defaults to SMTP_USER)
 *   SMTP_HOST / SMTP_PORT  optional, for a server other than Gmail
 *
 * Without SMTP_USER and SMTP_PASS nothing is sent and nothing breaks. Sending
 * never throws and gives up after a few seconds, so a slow or failing mail
 * server can never block or lose a booking.
 */
import nodemailer, { type Transporter } from "nodemailer";
import { siteConfig } from "@/lib/site-config";

export function isMailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transporter: Transporter | null = null;
function getTransporter() {
  if (transporter) return transporter;
  const auth = { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASS!.replace(/\s+/g, "") };
  transporter = process.env.SMTP_HOST
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 465),
        secure: Number(process.env.SMTP_PORT || 465) === 465,
        auth,
      })
    : nodemailer.createTransport({ service: "gmail", auth });
  return transporter;
}

type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string };

async function send(mail: Mail) {
  await getTransporter().sendMail({
    from: { name: siteConfig.name, address: process.env.SMTP_USER! },
    ...mail,
  });
}

/** Sends every mail, waiting at most `ms`. Failures are logged, never thrown. */
async function sendAllQuickly(mails: Mail[], ms = 7000) {
  if (!isMailConfigured() || !mails.length) return;
  const all = Promise.allSettled(mails.map(send)).then((results) =>
    results.forEach((r, i) => {
      if (r.status === "rejected") console.error(`[mail] "${mails[i].subject}" failed:`, r.reason);
    })
  );
  await Promise.race([all, new Promise((r) => setTimeout(r, ms))]);
}

const ownerEmail = () => process.env.OWNER_EMAIL || process.env.SMTP_USER || "";
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/* ── Formatting ───────────────────────────────────────────────────────── */

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function longDate(d: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(d)
    ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : d;
}

export function nightsBetween(a: string, b: string) {
  const ms = new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime();
  return Number.isFinite(ms) ? Math.max(0, Math.round(ms / 86_400_000)) : 0;
}

/** "₹4,500" → 4500 */
export function priceNumber(price: string | null | undefined) {
  return Number(String(price ?? "").replace(/[^\d]/g, "")) || 0;
}

const MAROON = "#6E1F22";
const INK = "#1C1714";

/** A plain, table-based layout that holds up in Gmail, Outlook and phone mail apps. */
function layout(title: string, intro: string, rows: [string, string][], footer: string) {
  const rowHtml = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 0;color:#6b625c;font-size:14px;width:40%;vertical-align:top">${esc(k)}</td>` +
        `<td style="padding:8px 0;color:${INK};font-size:14px;font-weight:600">${esc(v).replace(/\n/g, "<br>")}</td></tr>`
    )
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#F7EFE4;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7EFE4;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:${MAROON};padding:18px 24px;color:#FFFCF7;font-size:18px;font-weight:bold">${esc(siteConfig.name)}</td></tr>
<tr><td style="padding:24px">
<h1 style="margin:0 0 8px;font-size:20px;color:${INK}">${esc(title)}</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:22px;color:#3d3632">${intro}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eee;border-bottom:1px solid #eee">${rowHtml}</table>
<p style="margin:16px 0 0;font-size:14px;line-height:21px;color:#3d3632">${footer}</p>
</td></tr>
<tr><td style="padding:14px 24px;background:#FBF6EE;font-size:12px;color:#8a817a">${esc(siteConfig.name)} · ${esc(siteConfig.address.full)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [title, "", intro.replace(/<[^>]+>/g, ""), "", ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), "", footer.replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "")].join("\n");
  return { html, text };
}

/* ── Bookings ─────────────────────────────────────────────────────────── */

export type BookingMail = {
  id: number;
  roomName: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  /** Per-night rate, e.g. "₹4,500". */
  priceNight: string;
  /** "villa": pays on arrival. "paid": advance paid online. */
  payment: "villa" | "paid";
  /** The dates looked taken when the guest asked (or paid). */
  clash?: boolean;
};

export async function sendBookingEmails(b: BookingMail) {
  const nights = nightsBetween(b.checkIn, b.checkOut);
  const total = priceNumber(b.priceNight) * nights;
  const advance = b.payment === "paid" ? siteConfig.advanceAmount : 0;
  const due = Math.max(0, total - advance);
  const stay = `${longDate(b.checkIn)} → ${longDate(b.checkOut)}${nights ? ` (${nights} night${nights === 1 ? "" : "s"})` : ""}`;
  const money: [string, string][] = total
    ? [
        ["Total for stay", rupees(total)],
        ["Advance paid", advance ? rupees(advance) : ""],
        [advance ? "Pay at check-in" : "Pay at the villa", rupees(due)],
      ]
    : [];
  const phone = siteConfig.phones.primary;
  const wa = `https://wa.me/${siteConfig.phones.e164Primary.replace("+", "")}`;

  // Owner: everything needed to call the guest back.
  const ownerTitle = b.clash
    ? `Booking #${b.id}: dates look taken, call the guest`
    : b.payment === "paid"
      ? `New booking #${b.id}: advance paid`
      : `New booking request #${b.id}`;
  const owner = layout(
    ownerTitle,
    b.clash
      ? "This room already has a booking or block on some of these dates. Call the guest to sort it out."
      : b.payment === "paid"
        ? `${esc(b.name || "A guest")} paid the ${rupees(siteConfig.advanceAmount)} advance online.`
        : `${esc(b.name || "A guest")} asked to book and will pay at the villa. Call to confirm.`,
    [
      ["Booking ID", `#${b.id}`],
      ["Room", b.roomName],
      ["Stay", stay],
      ["Guests", b.guests],
      ["Name", b.name],
      ["Phone", b.phone],
      ["Email", b.email],
      ["Notes", b.notes],
      ...money,
    ],
    `Open the admin panel: <a href="${siteConfig.url}/admin/bookings/" style="color:${MAROON}">${siteConfig.url}/admin/bookings/</a>`
  );

  const mails: Mail[] = [];
  if (ownerEmail()) {
    mails.push({
      to: ownerEmail(),
      subject: `${ownerTitle} · ${b.roomName}, ${longDate(b.checkIn)}`,
      replyTo: isEmail(b.email) ? b.email : undefined,
      ...owner,
    });
  }

  // Guest: a receipt they can keep, if they gave an email.
  if (isEmail(b.email)) {
    const guestTitle =
      b.payment === "paid" && !b.clash ? "Your booking is confirmed" : b.payment === "paid" ? "We received your advance" : "We received your booking request";
    const guestIntro =
      b.payment === "paid" && !b.clash
        ? `Namaste ${esc(b.name || "")}, thank you. Your ${rupees(advance)} advance is received and your room is held.`
        : b.payment === "paid"
          ? `Namaste ${esc(b.name || "")}, your ${rupees(advance)} advance is received. Some of your dates were just taken, so we will call you shortly to sort it out.`
          : `Namaste ${esc(b.name || "")}, thank you for choosing us. We will call or WhatsApp you shortly to confirm your room.`;
    const guest = layout(
      guestTitle,
      guestIntro,
      [
        ["Booking ID", `#${b.id}`],
        ["Room", b.roomName],
        ["Stay", stay],
        ["Check-in", `from ${siteConfig.checkInTime}`],
        ["Check-out", `by ${siteConfig.checkOutTime}`],
        ["Guests", b.guests],
        ...money,
      ],
      `Questions? Call <a href="tel:${siteConfig.phones.e164Primary}" style="color:${MAROON}">${esc(phone)}</a> or <a href="${wa}" style="color:${MAROON}">message us on WhatsApp</a>.<br>Address: ${esc(siteConfig.address.full)}`
    );
    mails.push({ to: b.email.trim(), subject: `${guestTitle} · ${siteConfig.name} (#${b.id})`, replyTo: ownerEmail() || undefined, ...guest });
  }

  await sendAllQuickly(mails);
}

/* ── Contact enquiries ────────────────────────────────────────────────── */

export async function sendEnquiryEmail(m: { id: number; name: string; phone: string; email: string; message: string }) {
  if (!ownerEmail()) return;
  const body = layout(
    `New enquiry from ${m.name || "a visitor"}`,
    "Someone sent a message from the website.",
    [
      ["Name", m.name],
      ["Phone", m.phone],
      ["Email", m.email],
      ["Message", m.message],
    ],
    `Open the inbox: <a href="${siteConfig.url}/admin/bookings/?view=messages" style="color:${MAROON}">admin panel</a>`
  );
  await sendAllQuickly([
    { to: ownerEmail(), subject: `New enquiry from ${m.name || "a visitor"}`, replyTo: isEmail(m.email) ? m.email : undefined, ...body },
  ]);
}
