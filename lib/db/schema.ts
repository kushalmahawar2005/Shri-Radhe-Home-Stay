/**
 * ────────────────────────────────────────────────────────────────────────
 *  Database schema (Neon Postgres via Drizzle ORM).
 *
 *  Tables:
 *   - rooms          : every room shown on the site (admin add/edit/remove)
 *   - bookings       : booking requests + manual date blocks (availability)
 *   - messages       : contact-form submissions (admin inbox)
 *   - gallery_images : uploaded photos for the /gallery grid
 *   - site_content   : editable text blocks keyed by section name
 *   - admin_users    : panel login accounts
 * ────────────────────────────────────────────────────────────────────────
 */
import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  date,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

/* ── Rooms ──────────────────────────────────────────────────────────── */
export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  image: text("image").notNull().default(""),
  alt: text("alt").notNull().default(""),
  blurb: text("blurb").notNull().default(""),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  guests: text("guests").notNull().default(""),
  price: text("price").notNull().default("On Request"),
  priceNight: text("price_night").notNull().default(""),
  // Numeric per-night rate (in ₹) for any future calculations; nullable.
  priceAmount: integer("price_amount"),
  tagline: text("tagline").notNull().default(""),
  bed: text("bed").notNull().default(""),
  size: text("size").notNull().default(""),
  gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
  amenities: jsonb("amenities").$type<string[]>().notNull().default([]),
  highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ── Bookings & manual availability blocks ──────────────────────────── */
// kind:   "request" = guest/admin booking request | "block" = manual block
// status: "pending" | "confirmed" | "checked_in" | "checked_out" | "cancelled" | "no_show"
// A room is unavailable for dates covered by a "block" row or a booking whose
// status is in BLOCKING_STATUSES (confirmed, checked_in, checked_out).
export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    roomId: integer("room_id").references(() => rooms.id, {
      onDelete: "cascade",
    }),
    guestName: text("guest_name").notNull().default(""),
    phone: text("phone").notNull().default(""),
    email: text("email").notNull().default(""),
    checkIn: date("check_in").notNull(),
    checkOut: date("check_out").notNull(),
    guests: text("guests").notNull().default(""),
    notes: text("notes").notNull().default(""),
    status: text("status").notNull().default("pending"),
    kind: text("kind").notNull().default("request"),
    source: text("source").notNull().default("web"),
    paymentMode: text("payment_mode").notNull().default("pay_at_homestay"), // "online" | "pay_at_homestay" | "whatsapp"
    paymentStatus: text("payment_status").notNull().default("none"), // "none" | "pending" | "paid" | "failed" | "refunded"
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    amount: integer("amount"), // total in paise
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    roomDateIdx: index("bookings_room_date_idx").on(t.roomId, t.checkIn, t.checkOut),
    statusIdx: index("bookings_status_idx").on(t.status),
  })
);

/* ── Contact-form messages ──────────────────────────────────────────── */
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default(""),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  message: text("message").notNull().default(""),
  status: text("status").notNull().default("new"), // new | read | archived
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ── Gallery images ─────────────────────────────────────────────────── */
export const galleryImages = pgTable("gallery_images", {
  id: serial("id").primaryKey(),
  src: text("src").notNull(),
  alt: text("alt").notNull().default(""),
  category: text("category").notNull().default("Rooms"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ── Editable site content (singleton blocks keyed by section) ──────── */
export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ── Admin users ────────────────────────────────────────────────────── */
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ── Visitor analytics ──────────────────────────────────────────────── */
/**
 * One row per page view. No cookies and no IP address are stored: `visitor`
 * is a hash of IP + browser + day + a server secret, so the same person is
 * counted once a day and cannot be traced back.
 */
export const pageViews = pgTable(
  "page_views",
  {
    id: serial("id").primaryKey(),
    path: text("path").notNull(),
    visitor: text("visitor").notNull(),
    source: text("source").notNull().default("direct"), // google | instagram | facebook | whatsapp | youtube | bing | ai | other | direct
    referrer: text("referrer").notNull().default(""), // referring host, e.g. "www.google.com"
    device: text("device").notNull().default("desktop"), // mobile | tablet | desktop
    country: text("country").notNull().default(""),
    city: text("city").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    createdIdx: index("page_views_created_idx").on(t.createdAt),
    visitorIdx: index("page_views_visitor_idx").on(t.visitor, t.createdAt),
  })
);

/** Clicks worth counting: WhatsApp, call, popup shown or closed. */
export const siteEvents = pgTable(
  "site_events",
  {
    id: serial("id").primaryKey(),
    type: text("type").notNull(), // whatsapp_click | call_click | popup_shown | popup_closed
    path: text("path").notNull().default(""),
    visitor: text("visitor").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    typeCreatedIdx: index("site_events_type_created_idx").on(t.type, t.createdAt),
  })
);

/* ── Leads ──────────────────────────────────────────────────────────── */
/**
 * Everyone who left a phone number: booking requests (finished or not),
 * contact enquiries, callback requests and the offer popup.
 */
export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull().default(""),
    phone: text("phone").notNull(),
    email: text("email").notNull().default(""),
    source: text("source").notNull(), // booking | booking_incomplete | contact | callback | popup
    roomSlug: text("room_slug").notNull().default(""),
    checkIn: text("check_in").notNull().default(""),
    checkOut: text("check_out").notNull().default(""),
    guests: text("guests").notNull().default(""),
    message: text("message").notNull().default(""),
    page: text("page").notNull().default(""),
    bookingId: integer("booking_id"),
    status: text("status").notNull().default("new"), // new | contacted | converted | lost
    notes: text("notes").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    createdIdx: index("leads_created_idx").on(t.createdAt),
    phoneIdx: index("leads_phone_idx").on(t.phone),
    statusIdx: index("leads_status_idx").on(t.status),
  })
);

/* ── Failed admin sign-ins (rate limiting) ──────────────────────────── */
/**
 * One row per key ("email:<address>" or "ip:<address>"): how many sign-ins
 * failed since `firstAt`, and until when the key is locked out.
 */
export const loginAttempts = pgTable("login_attempts", {
  key: text("key").primaryKey(),
  failures: integer("failures").notNull().default(0),
  firstAt: timestamp("first_at", { withTimezone: true }).notNull().defaultNow(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
});

/* ── Admin push notifications (one row per device that opted in) ──── */
export const pushSubscriptions = pgTable("push_subscriptions", {
  id: serial("id").primaryKey(),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  adminEmail: text("admin_email").notNull().default(""),
  userAgent: text("user_agent").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ── Inferred types ─────────────────────────────────────────────────── */
export type Lead = typeof leads.$inferSelect;
export type Room = typeof rooms.$inferSelect;
export type NewRoom = typeof rooms.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type GalleryImage = typeof galleryImages.$inferSelect;
export type SiteContentRow = typeof siteContent.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;
export type PushSubscriptionRow = typeof pushSubscriptions.$inferSelect;
