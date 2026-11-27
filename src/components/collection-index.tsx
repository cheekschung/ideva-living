"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { Arrow } from "./ui";

export type IndexItem = { slug: string; name: string; short: string; kicker: string; hero: string; count: number };

/** Large editorial index of collections; a floating image follows the cursor on desktop. */
export function CollectionIndex({ items }: { items: IndexItem[] }) {
  const [active, setActive] = useState<IndexItem | null>(null);
  const ref = useRef<HTMLUListElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 24 });
  const sy = useSpring(y, { stiffness: 180, damping: 24 });

  return (
    <div className="relative">
      <ul
        ref={ref}
        className="border-t border-char/15"
        onPointerMove={(e) => {
          const r = ref.current!.getBoundingClientRect();
          x.set(e.clientX - r.left);
          y.set(e.clientY - r.top);
        }}
        onPointerLeave={() => setActive(null)}
      >
        {items.map((c, i) => (
          <li key={c.slug} className="border-b border-char/15" onPointerEnter={() => setActive(c)}>
            <Link
              href={`/collections/${c.slug}`}
              className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-5 md:grid-cols-[4rem_1.4fr_1fr_6rem_auto] md:py-7"
            >
              <span className="label text-ash">{String(i + 1).padStart(2, "0")}</span>
              <span className="display text-[clamp(2.2rem,5.5vw,5rem)] transition-[transform,color] duration-700 ease-[var(--ease-arch)] group-hover:translate-x-4 group-hover:text-terracotta">
                {c.name}
              </span>
              <span className="hidden text-graphite md:block">
                <span className="label block text-ash">{c.kicker}</span>
                {c.short}
              </span>
              <span className="label hidden text-ash md:block">{c.count ? `${c.count} surfaces` : "On request"}</span>
              <Arrow className="transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {active && (
          <motion.div
            className="pointer-events-none absolute left-0 top-0 z-10 hidden h-72 w-56 overflow-hidden md:block"
            style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.35 }}
          >
            <AnimatePresence mode="popLayout">
              <motion.div key={active.slug} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Image src={active.hero} alt="" fill sizes="224px" className="object-cover" />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
