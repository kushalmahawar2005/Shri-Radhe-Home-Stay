"use client";

import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, PenLine, Star, X } from "lucide-react";
import { cn } from "@/lib/utils";

const LABELS = ["", "Not good", "Could be better", "Good", "Very good", "Loved it"];
const MAX = 1200;

export function WriteReview({
  room,
  whatsappNumber,
  className,
}: {
  room: { slug: string; name: string };
  whatsappNumber: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open && done) {
      // Start fresh next time once the dialog has closed.
      const t = setTimeout(() => {
        setDone(false);
        setRating(0);
        setBody("");
      }, 300);
      return () => clearTimeout(t);
    }
  }, [open, done]);

  const shown = hover || rating;

  /** Opens WhatsApp with the review written out, ready for the guest to send to the host. */
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const city = String(form.get("location") ?? "").trim();
    const text = body.trim();
    if (!rating) return setError("Please choose a star rating.");
    if (name.length < 2) return setError("Please enter your name.");
    if (text.length < 20) return setError("Please write at least 20 characters about your stay.");

    const message = [
      `Review for ${room.name}`,
      `${"⭐".repeat(rating)} (${rating}/5, ${LABELS[rating]})`,
      "",
      text,
      "",
      `- ${name}${city ? `, ${city}` : ""}`,
    ].join("\n");
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    setDone(true);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className={cn(
            "group inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3 text-base font-semibold text-cream-light shadow-soft transition hover:bg-emerald-light active:scale-[0.98]",
            className
          )}
        >
          <PenLine className="h-4 w-4 transition-transform group-hover:-rotate-12" aria-hidden="true" />
          Write a review
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-ink/50 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed inset-x-0 bottom-0 z-[71] max-h-[92dvh] overflow-y-auto rounded-t-[24px] bg-cream-light p-6 shadow-float outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-8 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(34rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[24px] sm:p-8 sm:data-[state=open]:zoom-in-95 sm:data-[state=open]:slide-in-from-bottom-0"
          aria-describedby={undefined}
        >
          <Dialog.Close
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-ui-muted transition hover:bg-ui-soft hover:text-ink"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </Dialog.Close>

          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <motion.div
                key="done"
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center py-6 text-center"
              >
                <motion.svg
                  viewBox="0 0 64 64"
                  className="h-20 w-20 text-emerald"
                  initial={reduced ? false : { scale: 0.6, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16 }}
                  aria-hidden="true"
                >
                  <circle cx="32" cy="32" r="30" fill="#E0C77E" opacity="0.35" />
                  <motion.path
                    d="M19 33l9 9 18-20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  />
                </motion.svg>
                <Dialog.Title className="mt-5 font-serif text-[2rem] font-bold text-emerald">Thank you!</Dialog.Title>
                <p className="mt-2 max-w-sm text-base text-ui-muted">
                  WhatsApp has opened with your review for {room.name}. Tap send there so it reaches the host.
                </p>
                <Dialog.Close className="mt-7 rounded-full border border-ui-line px-6 py-3 font-semibold transition hover:bg-ui-soft">
                  Done
                </Dialog.Close>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={onSubmit} noValidate exit={reduced ? undefined : { opacity: 0, y: -8 }}>
                <Dialog.Title className="pr-10 font-serif text-[2rem] font-bold leading-tight">
                  How was your stay in <span className="text-emerald">{room.name}</span>?
                </Dialog.Title>
                <p className="mt-1 text-sm text-ui-muted">Your review helps other families plan their darshan.</p>

                {/* Stars */}
                <fieldset className="mt-6">
                  <legend className="text-sm font-semibold">Your rating</legend>
                  <div className="mt-2 flex items-center gap-4">
                    <div className="flex gap-1.5" onMouseLeave={() => setHover(0)}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <motion.button
                          key={n}
                          type="button"
                          onClick={() => setRating(n)}
                          onMouseEnter={() => setHover(n)}
                          whileTap={reduced ? undefined : { scale: 0.8 }}
                          animate={!reduced && rating === n ? { scale: [1, 1.3, 1] } : undefined}
                          transition={{ duration: 0.3 }}
                          className="rounded-md p-0.5"
                          aria-label={`${n} star${n > 1 ? "s" : ""}, ${LABELS[n]}`}
                          aria-pressed={rating === n}
                        >
                          <Star
                            className={cn(
                              "h-9 w-9 transition-colors duration-150",
                              n <= shown ? "fill-gold text-gold" : "fill-transparent text-ui-line"
                            )}
                            strokeWidth={1.5}
                          />
                        </motion.button>
                      ))}
                    </div>
                    <span className="min-w-[7rem] font-serif text-xl font-bold italic text-gold-dark" aria-live="polite">
                      {LABELS[shown]}
                    </span>
                  </div>
                </fieldset>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold">Your name</span>
                    <input
                      name="name"
                      required
                      maxLength={60}
                      autoComplete="name"
                      className="mt-1.5 w-full rounded-[10px] border border-ui-line bg-white/70 px-3.5 py-3 text-base outline-none transition focus:border-emerald focus:ring-2 focus:ring-emerald/15"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold">
                      City <span className="font-normal text-ui-muted">(optional)</span>
                    </span>
                    <input
                      name="location"
                      maxLength={60}
                      autoComplete="address-level2"
                      placeholder="e.g. Ahmedabad"
                      className="mt-1.5 w-full rounded-[10px] border border-ui-line bg-white/70 px-3.5 py-3 text-base outline-none transition placeholder:text-ui-muted/60 focus:border-emerald focus:ring-2 focus:ring-emerald/15"
                    />
                  </label>
                </div>

                <label className="mt-4 block">
                  <span className="text-sm font-semibold">Your review</span>
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value.slice(0, MAX))}
                    rows={5}
                    required
                    placeholder="The room, the hosts, the walk to darshan…"
                    className="mt-1.5 w-full resize-none rounded-[10px] border border-ui-line bg-white/70 px-3.5 py-3 text-base leading-6 outline-none transition placeholder:text-ui-muted/60 focus:border-emerald focus:ring-2 focus:ring-emerald/15"
                  />
                  <span className="mt-1 flex justify-between text-xs text-ui-muted">
                    <span>{body.trim().length < 20 ? `${20 - body.trim().length} more characters to go` : "Looks good"}</span>
                    <span className="tabular-nums">
                      {body.length}/{MAX}
                    </span>
                  </span>
                </label>

                {error ? (
                  <p role="alert" className="mt-4 rounded-[10px] bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-[12px] bg-emerald py-3.5 text-base font-semibold text-cream-light transition hover:bg-emerald-light"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  Send review on WhatsApp
                </button>
                <p className="mt-3 text-center text-xs text-ui-muted">
                  Your review goes straight to the host on WhatsApp.
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
