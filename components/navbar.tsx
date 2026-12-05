"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { MessageCircle, CalendarCheck, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

type NavBrand = { name: string; shortName: string; logo: string | null };

export function Navbar({
  brand,
  whatsappPrimary,
}: {
  brand: NavBrand;
  whatsappPrimary: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Phones get the menu as a bottom sheet (thumb reach, drag down to close); tablets keep the dropdown.
  const [isPhone, setIsPhone] = useState(false);
  // The gold line under the links glides to whichever link the pointer or focus is on,
  // and settles back under the current page's link.
  const [pointed, setPointed] = useState<string | null>(null);
  const pathname = usePathname();
  const reduced = useReducedMotion();
  // Thin gold bar along the header's bottom edge showing how far down the page you are.
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });
  const isActive = (href: string) => {
    const path = href.split("#")[0].replace(/\/$/, "") || "/";
    const current = pathname.replace(/\/$/, "") || "/";
    return path === "/" ? current === "/" : current.startsWith(path);
  };

  // Home page only: while the reader is at the very top, the header sits
  // transparent over the full-bleed hero photograph. Every other page, and
  // the home page once scrolled or with the menu open, keeps the cream bar.
  const overHero = pathname === "/" && !scrolled && !open;
  // Room detail pages bring their own back / share / save bar on phones, so the
  // site header steps aside there to give the photos the full screen.
  const hideOnPhone = /^\/rooms\/[^/]+\/?$/.test(pathname);
  const activeHref = siteConfig.nav.find((item) => isActive(item.href))?.href ?? null;
  const lineAt = pointed ?? activeHref;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return () => { document.body.style.overflow = ""; };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsPhone(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Close the menu after navigating.
  useEffect(() => setOpen(false), [pathname]);

  // Links and the two actions, shared by the phone sheet and the tablet dropdown.
  const menuBody = (
    <>
      <nav aria-label="Mobile" className="flex flex-col">
        {siteConfig.nav.map((item, i) => (
          <Link
            key={item.href}
            href={item.href}
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            aria-current={isActive(item.href) ? "page" : undefined}
            style={{ transitionDelay: open ? `${80 + i * 45}ms` : "0ms" }}
            className={cn(
              "group flex items-center justify-between rounded-xl px-4 py-3.5 font-serif text-xl font-semibold transition-[opacity,transform,background-color,color] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:bg-gold/10",
              open ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0",
              isActive(item.href) ? "bg-gold/10 text-emerald" : "text-ink/85"
            )}
          >
            {item.label}
            <ArrowUpRight className="h-4 w-4 text-gold-dark opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
          </Link>
        ))}
      </nav>
      <div
        className={cn(
          "mt-3 grid grid-cols-2 gap-2 border-t border-gold/25 pt-3 transition-[opacity,transform] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        )}
        style={{ transitionDelay: open ? `${80 + siteConfig.nav.length * 45}ms` : "0ms" }}
      >
        <Button asChild variant="outline" className="h-11">
          <a href={whatsappPrimary} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </Button>
        <Button asChild variant="primary" className="h-11">
          <Link href="/booking" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
            <CalendarCheck className="h-4 w-4" />
            Book Now
          </Link>
        </Button>
      </div>
    </>
  );

  return (
    <>
    <header
      className={cn(
        "ui-drop-in header-bar sticky top-0 z-50 w-full border-b transition-[background-color,box-shadow,border-color] duration-300",
        hideOnPhone && "max-md:hidden",
        overHero
          ? "border-transparent bg-transparent"
          : scrolled
            ? // Frosted glass, kept light: a mostly opaque cream bar with a small blur. A large
              // blur radius here is recomputed on every scroll frame and made the page stutter.
              "border-white/40 bg-cream/90 shadow-[0_6px_24px_-10px_rgba(51,41,30,0.20),inset_0_1px_0_rgba(255,255,255,0.55)] backdrop-blur-sm supports-[backdrop-filter]:bg-cream/80"
            : "border-transparent bg-cream/90"
      )}
    >
      <nav
        className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-5 xl:px-10"
        aria-label="Primary"
      >
        {/* The logo settles a little smaller once the page scrolls. */}
        <Link
          href="/#home"
          aria-label={`${brand.name} — home`}
          className={cn("m-rise-in flex shrink-0 origin-left items-center transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]", scrolled && !open ? "scale-[0.92]" : "scale-100")}
        >
          <Logo name={brand.name} shortName={brand.shortName} logo={brand.logo} invert={overHero} animated size="lg" />
        </Link>

        {/* Desktop links */}
        <ul
          className="hidden items-center gap-4 lg:flex xl:gap-5 2xl:gap-9"
          onPointerLeave={() => setPointed(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPointed(null);
          }}
        >
          {siteConfig.nav.map((item, i) => (
            <li
              key={item.href}
              className="ui-rise-in"
              style={{ animationDelay: `${150 + i * 60}ms` }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(item.href)}
              onFocus={() => setPointed(item.href)}
            >
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "relative inline-block whitespace-nowrap py-1 text-[1.08rem] font-bold tracking-[0.01em] transition-[color,transform] duration-300 hover:-translate-y-0.5 xl:text-[1.25rem] 2xl:text-[1.32rem]",
                  overHero
                    ? isActive(item.href)
                      ? "text-white"
                      : "text-cream-light/90 hover:text-white"
                    : isActive(item.href)
                      ? "text-emerald"
                      : "text-ink/75 hover:text-emerald"
                )}
              >
                {item.label}
                {lineAt === item.href ? (
                  <motion.span
                    layoutId="nav-line"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gold after:absolute after:left-1/2 after:top-1/2 after:h-1.5 after:w-1.5 after:-translate-x-1/2 after:-translate-y-1/2 after:rotate-45 after:bg-gold"
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ui-rise-in hidden items-center gap-3 [animation-delay:550ms] lg:flex">
          <Button asChild variant={overHero ? "outlineLight" : "outline"} size="sm" className="group relative h-11 w-11 px-0 text-base font-bold transition-transform duration-300 hover:-translate-y-0.5 xl:w-auto xl:px-5 [&_svg]:size-[18px]">
            {/* Between 1024 and 1280px the larger links leave no room for the label, so the
                button shows only its icon there. */}
            <a href={whatsappPrimary} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              {/* "We're online" dot. */}
              <span className="absolute -top-0.5 right-0.5 flex h-2.5 w-2.5 xl:-top-1 xl:right-3" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366]/70" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#25D366] ring-2 ring-cream" />
              </span>
              <MessageCircle className="ui-wiggle h-4 w-4" />
              <span className="hidden xl:inline">WhatsApp</span>
            </a>
          </Button>
          <Button asChild variant="primary" size="sm" className="group relative h-11 overflow-hidden px-4 text-base xl:px-5 font-bold [&_svg]:size-[18px] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(30,74,60,0.7)]">
            <Link href="/booking">
              <span className="ui-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" aria-hidden="true" />
              <CalendarCheck className="ui-wiggle relative h-4 w-4" />
              <span className="relative">Book Now</span>
            </Link>
          </Button>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className={cn(
            "m-rise-in inline-flex items-center justify-center rounded-md p-2 transition-colors [animation-delay:120ms] lg:hidden",
            overHero ? "text-cream-light" : "text-emerald"
          )}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {/* Three lines that fold into a cross. */}
          <span className="relative block h-5 w-6" aria-hidden="true">
            <span className={cn("absolute left-0 top-[3px] h-[2px] w-6 rounded-full bg-current transition-transform duration-300 [transition-timing-function:cubic-bezier(0.65,0,0.35,1)]", open && "translate-y-[7px] rotate-45")} />
            <span className={cn("absolute left-0 top-[10px] h-[2px] w-4 rounded-full bg-current transition-[opacity,transform] duration-200", open && "translate-x-2 opacity-0")} />
            <span className={cn("absolute left-0 top-[17px] h-[2px] w-6 rounded-full bg-current transition-transform duration-300 [transition-timing-function:cubic-bezier(0.65,0,0.35,1)]", open && "-translate-y-[7px] -rotate-45")} />
          </span>
        </button>
      </nav>

      <motion.div
        className={cn(
          "pointer-events-none absolute inset-x-0 -bottom-px h-[2px] origin-left bg-gradient-to-r from-gold via-[#f1d58c] to-gold transition-opacity duration-300",
          overHero || open ? "opacity-0" : "opacity-100"
        )}
        style={{ scaleX: progress }}
        aria-hidden="true"
      />
    </header>

      {/* Mobile menu: overlays the page below the header instead of pushing it down. */}
      <div
        className={cn("fixed inset-0 z-40 lg:hidden", open ? "visible" : "invisible delay-300")}
        aria-hidden={!open}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          data-no-press
          onClick={() => setOpen(false)}
          className={cn(
            "absolute inset-0 bg-[#0c1c15]/50 backdrop-blur-sm transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0"
          )}
        />
        {isPhone ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-x-0 bottom-0 max-h-[88svh] touch-none overflow-y-auto rounded-t-[1.75rem] border-t border-gold/30 bg-cream-light px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-24px_60px_-20px_rgba(12,28,21,0.55)]"
            initial={false}
            animate={{ y: open ? 0 : "105%" }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38, mass: 0.9 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.9 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 500) setOpen(false);
            }}
          >
            {/* Grab handle */}
            <div className="mx-auto mb-2 mt-1 h-1.5 w-11 rounded-full bg-ink/15" aria-hidden="true" />
            {menuBody}
          </motion.div>
        ) : (
          <div
            className={cn(
              "absolute inset-x-3 top-[80px] max-h-[calc(100svh-96px)] overflow-y-auto rounded-[1.5rem] border border-gold/30 bg-cream-light p-3 shadow-[0_30px_60px_-20px_rgba(12,28,21,0.5)] transition-[opacity,transform] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] sm:inset-x-auto sm:right-5 sm:w-[22rem]",
              open ? "translate-y-0 scale-100 opacity-100" : "-translate-y-3 scale-[0.97] opacity-0"
            )}
            style={{ transformOrigin: "top right" }}
          >
            {menuBody}
          </div>
        )}
      </div>
    </>
  );
}
