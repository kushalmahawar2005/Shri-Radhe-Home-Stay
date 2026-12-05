"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, PhoneCall } from "lucide-react";
import { submitLead } from "@/app/(site)/lead-actions";
import { cn } from "@/lib/utils";

const inputCls =
  "w-full min-w-0 rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink/45 transition-colors focus-visible:border-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/15";

/**
 * Name + mobile number, filed as a lead. Used by the room page's callback box
 * and the offer popup.
 */
export function LeadForm({
  source,
  roomSlug = "",
  button = "Request a call",
  onDone,
  className,
}: {
  source: "callback" | "popup";
  roomSlug?: string;
  button?: string;
  onDone?: () => void;
  className?: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    setError("");
    start(async () => {
      const res = await submitLead({
        name: get("name"),
        phone: get("phone"),
        website: get("website"),
        source,
        roomSlug,
        page: window.location.pathname,
      }).catch(() => ({ ok: false as const, error: "failed" as const }));
      if (res.ok) {
        setDone(true);
        try {
          localStorage.setItem("srv-lead-sent", String(Date.now()));
        } catch {}
        onDone?.();
      } else {
        setError(
          res.error === "invalid-phone"
            ? "Enter a 10-digit mobile number."
            : res.error === "busy"
              ? "Too many tries. Please call or WhatsApp us instead."
              : "Could not send. Please call or WhatsApp us instead."
        );
      }
    });
  }

  if (done) {
    return (
      <p className={cn("flex items-start gap-2 rounded-xl bg-[#EEF6EF] px-3.5 py-3 text-sm text-ink", className)} role="status">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E7D4F]" aria-hidden="true" />
        Thank you. The family will call you back soon.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className={cn("grid gap-2.5", className)} noValidate>
      <label className="sr-only" htmlFor={`${source}-name`}>Your name</label>
      <input id={`${source}-name`} name="name" autoComplete="name" placeholder="Your name" className={inputCls} />
      <label className="sr-only" htmlFor={`${source}-phone`}>Mobile number</label>
      <input
        id={`${source}-phone`}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        placeholder="Mobile number"
        aria-invalid={error ? true : undefined}
        className={cn(inputCls, error && "border-red-400")}
      />
      {/* Honeypot for bots; hidden from people and screen readers. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error ? <p role="alert" className="text-xs font-medium text-red-600">{error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-emerald px-5 text-[15px] font-semibold text-cream-light transition-colors hover:bg-emerald-dark disabled:opacity-70"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <PhoneCall className="h-4 w-4" aria-hidden="true" />}
        {button}
      </button>
    </form>
  );
}

/** Room page box: ask the family to call back. */
export function CallbackBox({ roomSlug }: { roomSlug: string }) {
  return (
    <div className="mt-4 rounded-[1.25rem] border border-ink/[0.08] bg-white p-4 sm:p-5">
      <p className="font-semibold text-ink">Prefer a call?</p>
      <p className="mt-0.5 text-sm text-ink/70">Leave your number and we will call you about rooms and rates.</p>
      <LeadForm source="callback" roomSlug={roomSlug} className="mt-3" />
    </div>
  );
}
