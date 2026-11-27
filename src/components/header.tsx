"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { nav } from "@/lib/site";
import type { Settings } from "@/lib/defaults";
import { EASE_DRAWER, EASE_IN_OUT, EASE_OUT } from "@/lib/motion";
import { useSampleTray } from "./sample-tray";
import { useScrollLock } from "./smooth-scroll";

const menuImages: Record<string, string> = {
  "/collections": "/img/photo/arch-lobby.jpg",
  "/applications": "/img/photo/aqua-pool-top.jpg",
  "/studio": "/img/aqua/oce-013.png",
  "/projects": "/img/photo/terrazzo-atrium.jpg",
  "/about": "/img/photo/arte-terracotta-cafe.jpg",
  "/journal": "/img/photo/nature-stone-wall.jpg",
  "/contact": "/img/photo/arte-green-cafe.jpg",
};

/** Pages whose first section is dark, so the header starts in light ink. */
const darkTop = (p: string) => p === "/" || p.startsWith("/projects/") || p === "/studio";

export function Header({ settings }: { settings: Settings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hover, setHover] = useState<string>("/collections");
  const { codes } = useSampleTray();
  useScrollLock(open);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu on navigation
  useEffect(() => setOpen(false), [pathname]);

  const light = !scrolled && darkTop(pathname) && !open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,color,border-color] duration-500 ${
          open
            ? "text-ivory"
            : scrolled
              ? "border-b border-char/10 bg-ivory/85 text-char backdrop-blur-md"
              : light
                ? "text-ivory"
                : "text-char"
        }`}
      >
        <div className="wrap flex h-16 items-center justify-between gap-6 md:h-20">
          <Link href="/" className="group flex items-baseline gap-2" aria-label="IDEVA Living — home">
            <span className="display text-[1.65rem] tracking-[0.02em] md:text-3xl">IDEVA</span>
            <span className="label opacity-70">Living</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {nav.slice(0, 6).map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`link-u text-[0.8125rem] ${pathname.startsWith(n.href) ? "bg-[length:100%_1px]" : ""}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            <Link href="/contact?intent=sample" className="label hidden items-center gap-2 sm:flex" aria-label={`Sample tray, ${codes.length} selected`}>
              <span className="grid h-6 min-w-6 place-items-center border border-current px-1">{codes.length}</span>
              Samples
            </Link>
            <Link
              href="/contact?intent=consultation"
              className={`btn hidden py-2.5 md:inline-flex ${light || open ? "btn-light" : "btn-solid"}`}
            >
              Book a consultation
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="label flex h-10 items-center gap-3 pl-2"
            >
              <span className="hidden sm:inline">{open ? "Close" : "Menu"}</span>
              <span className="relative block h-3 w-7" aria-hidden>
                <span className={`absolute left-0 h-px w-full bg-current transition-transform duration-500 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px w-full bg-current transition-transform duration-500 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 overflow-y-auto bg-ink text-ivory"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.3, ease: EASE_IN_OUT } }}
            transition={{ duration: 0.45, ease: EASE_DRAWER }}
          >
            <div className="wrap grid min-h-full grid-cols-1 gap-10 pb-10 pt-28 lg:grid-cols-12">
              <ul className="lg:col-span-7">
                {[{ label: "Home", href: "/" }, ...nav].map((n, i) => (
                  <motion.li
                    key={n.href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.04, duration: 0.4, ease: EASE_OUT }}
                    className="border-b border-ivory/10"
                  >
                    <Link
                      href={n.href}
                      onMouseEnter={() => setHover(n.href)}
                      onFocus={() => setHover(n.href)}
                      className="group flex items-baseline gap-5 py-3 md:py-4"
                    >
                      <span className="label w-8 text-ivory/40">{String(i).padStart(2, "0")}</span>
                      <span className="display text-4xl transition-[transform,color] duration-500 group-hover:translate-x-3 group-hover:text-stone md:text-6xl">
                        {n.label}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="hidden flex-col justify-between lg:col-span-4 lg:col-start-9 lg:flex">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-char">
                  <AnimatePresence mode="popLayout">
                    <motion.div
                      key={hover}
                      className="absolute inset-0"
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE_OUT }}
                    >
                      <Image src={menuImages[hover] ?? menuImages["/collections"]} alt="" fill sizes="30vw" className="object-cover" />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="mt-8 space-y-2 text-sm text-ivory/70">
                  <p className="label text-ivory/40">Talk to a material specialist</p>
                  {settings.phones.map((p) => (
                    <a key={p.href} href={p.href} className="link-u block">
                      {p.label}
                    </a>
                  ))}
                  <a href={`mailto:${settings.email}`} className="link-u block">
                    {settings.email}
                  </a>
                  <a href={settings.lineUrl} target="_blank" rel="noopener noreferrer" className="link-u block">
                    LINE Official Account ↗
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
