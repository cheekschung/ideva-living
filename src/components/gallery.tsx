"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useScrollLock } from "./smooth-scroll";

export type GalleryItem = { src: string; alt: string; caption: string };

/** Asymmetric image gallery with a full-screen, keyboard-navigable lightbox. */
export function Gallery({ items }: { items: GalleryItem[] }) {
  const [i, setI] = useState<number | null>(null);
  const go = useCallback((d: number) => setI((n) => (n === null ? n : (n + d + items.length) % items.length)), [items.length]);

  useScrollLock(i !== null);

  useEffect(() => {
    if (i === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setI(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.documentElement.style.overflow = "";
    };
  }, [i, go]);

  const spans = ["md:col-span-7", "md:col-span-5 md:mt-24", "md:col-span-5 md:col-start-3", "md:col-span-5"];

  return (
    <>
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {items.map((it, k) => (
          <li key={it.src} className={spans[k % spans.length]}>
            <button onClick={() => setI(k)} className="group block w-full text-left" aria-label={`Open image: ${it.alt}`}>
              <div className="relative aspect-[4/5] overflow-hidden bg-bone">
                <Image src={it.src} alt={it.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-arch)] group-hover:scale-105" />
              </div>
              <p className="label mt-3 text-ash">
                Fig. {String(k + 1).padStart(2, "0")} — {it.caption}
              </p>
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {i !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Image viewer"
            className="fixed inset-0 z-[80] flex flex-col bg-ink text-ivory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="wrap flex h-16 items-center justify-between">
              <p className="label text-ivory/60">
                {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} — {items[i].caption}
              </p>
              <button onClick={() => setI(null)} className="label link-u">
                Close ×
              </button>
            </div>
            <div className="relative flex-1">
              <AnimatePresence mode="popLayout">
                <motion.div key={i} className="absolute inset-4 md:inset-10" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.5 }}>
                  <Image src={items[i].src} alt={items[i].alt} fill sizes="100vw" className="object-contain" />
                </motion.div>
              </AnimatePresence>
              {items.length > 1 && (
                <>
                  <button onClick={() => go(-1)} aria-label="Previous image" className="label absolute left-0 top-0 h-full w-1/3 cursor-w-resize" />
                  <button onClick={() => go(1)} aria-label="Next image" className="label absolute right-0 top-0 h-full w-1/3 cursor-e-resize" />
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
