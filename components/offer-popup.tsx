"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { LeadForm } from "@/components/lead-form";
import { track } from "@/components/site-tracker";

const SEEN_KEY = "srv-offer-seen";
const SENT_KEY = "srv-lead-sent";
const QUIET_DAYS = 7;
const DELAY_MS = 30_000;
/** Pages where the visitor is already booking or writing to us. */
const SKIP = /^\/(booking|contact)/;

function recently(key: string) {
  try {
    const t = Number(localStorage.getItem(key));
    return t && Date.now() - t < QUIET_DAYS * 86_400_000;
  } catch {
    return true;
  }
}

/**
 * Asks once a week for a number to call back with the best rate: after 30
 * seconds on the site, or when a desktop visitor moves to leave the tab.
 * Never on the booking or contact pages, and never again after a number is left.
 */
export function OfferPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (SKIP.test(pathname) || recently(SEEN_KEY) || recently(SENT_KEY)) return;
    const show = () => {
      if (recently(SEEN_KEY)) return;
      try {
        localStorage.setItem(SEEN_KEY, String(Date.now()));
      } catch {}
      setOpen(true);
      track("popup_shown");
    };
    const timer = window.setTimeout(show, DELAY_MS);
    const onLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && window.matchMedia("(pointer: fine)").matches) show();
    };
    document.addEventListener("mouseout", onLeave);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseout", onLeave);
    };
  }, [pathname]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) track("popup_closed");
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-[#1A0D0B]/50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-4 bottom-4 z-[81] mx-auto max-w-md rounded-[1.5rem] bg-cream-light p-5 shadow-[0_24px_60px_-20px_rgba(26,13,11,0.5)] focus:outline-none sm:inset-x-0 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:p-6">
          <Dialog.Close className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink" aria-label="Close">
            <X className="h-5 w-5" />
          </Dialog.Close>
          <p lang="hi" className="text-sm font-medium text-[#9A6414]">जय श्री कृष्ण</p>
          <Dialog.Title className="mt-1 pr-8 font-serif text-[1.6rem] font-semibold leading-tight text-ink">
            Get the best rate for your dates
          </Dialog.Title>
          <Dialog.Description className="mt-1.5 text-sm leading-6 text-ink/75">
            Leave your number and the family will call you with today&rsquo;s rate and free rooms. We only call about your stay.
          </Dialog.Description>
          <LeadForm source="popup" button="Call me back" className="mt-4" onDone={() => window.setTimeout(() => setOpen(false), 2500)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
