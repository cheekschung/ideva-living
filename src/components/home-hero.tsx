"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Arrow } from "./ui";

const scenes = [
  { src: "/img/photo/aqua-pool-top.jpg", kicker: "Water", title: "IDEVA AQUA", caption: "Pool in ID-AQUA002 stone-look porcelain", href: "/collections/aqua" },
  { src: "/img/photo/arte-green-cafe.jpg", kicker: "Craft", title: "IDEVA ARTE", caption: "Café wall in ID-ARTE001 glazed ceramic", href: "/collections/arte" },
  { src: "/img/photo/nature-greenstone-pool.jpg", kicker: "Earth", title: "IDEVA NATURE", caption: "Pool in ID-NATIRE101 green stone", href: "/collections/natural-stone" },
  { src: "/img/photo/arch-lobby.jpg", kicker: "Structure", title: "IDEVA ARCH", caption: "Lobby in ID-ARCH101 porcelain", href: "/collections/arch" },
];

const words = ["Beyond the", "Surface."];

export function HomeHero({ lede }: { lede: string }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 120]);

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % scenes.length), 5200);
    return () => clearInterval(t);
  }, [reduce]);

  const s = scenes[i];

  return (
    <section className="hairline-grid relative overflow-hidden bg-ink text-ivory">
      <div className="wrap grid min-h-[100svh] grid-cols-1 gap-10 pb-10 pt-28 md:pt-32 lg:grid-cols-12 lg:gap-6">
        {/* text column */}
        <div className="relative z-10 flex flex-col justify-between lg:col-span-7">
          <p className="hero-fade label flex items-center gap-3 text-ivory/60" style={{ animationDelay: "0ms" }}>
            <span className="h-1.5 w-1.5 bg-terracotta" /> Architectural surfaces · Thailand · Tile expertise since 2003
          </p>

          <div className="mt-14 lg:mt-0">
            <h1 className="display text-[clamp(3.6rem,11.5vw,11.5rem)] leading-[0.88]" aria-label="Beyond the Surface.">
              {words.map((w, k) => (
                <span key={w} className="block overflow-hidden pb-[0.06em]" aria-hidden>
                  <span className={`hero-line ${k === 1 ? "italic text-stone" : ""}`} style={{ animationDelay: `${100 + k * 120}ms` }}>
                    {w}
                  </span>
                </span>
              ))}
            </h1>

            <div className="hero-fade-up mt-8 flex max-w-xl flex-col gap-7" style={{ animationDelay: "450ms" }}>
              <p className="max-w-md text-[1.05rem] leading-relaxed text-ivory/70">{lede}</p>
              <div className="flex flex-wrap gap-3">
                <Link href="/collections" className="btn btn-light">
                  Explore collections <Arrow />
                </Link>
                <Link href="/contact?intent=consultation" className="btn btn-line text-ivory">
                  <span>Book a consultation</span>
                </Link>
              </div>
            </div>
          </div>

          <dl className="hero-fade label mt-14 grid grid-cols-3 gap-4 border-t border-ivory/15 pt-5 text-ivory/50 lg:mt-0" style={{ animationDelay: "650ms" }}>
            <div>
              <dt>Heritage</dt>
              <dd className="mt-1 text-ivory">20+ yrs · The Three Touch</dd>
            </div>
            <div>
              <dt>Palette</dt>
              <dd className="mt-1 text-ivory">150+ colour tones</dd>
            </div>
            <div>
              <dt>Service</dt>
              <dd className="mt-1 text-ivory">Consult · Supply · Install</dd>
            </div>
          </dl>
        </div>

        {/* image column */}
        <motion.div style={{ y: reduce ? 0 : y }} className="relative lg:col-span-5 lg:pt-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-char lg:aspect-auto lg:h-[calc(100%-4rem)]">
            <AnimatePresence mode="sync">
              <motion.div
                key={s.src}
                className="absolute inset-0"
                initial={reduce ? false : { clipPath: "inset(0 0 0 100%)" }}
                animate={{ clipPath: "inset(0 0 0 0%)" }}
                exit={{ opacity: 0.999 }}
                transition={{ duration: 1.3, ease: [0.7, 0, 0.2, 1] }}
              >
                <motion.div className="absolute inset-0" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 6.5, ease: "linear" }}>
                  <Image src={s.src} alt={s.caption} fill priority={i === 0} sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
                </motion.div>
              </motion.div>
            </AnimatePresence>
            <Link
              href={s.href}
              className="group absolute inset-x-0 bottom-0 z-10 flex items-end justify-between bg-gradient-to-t from-ink/80 to-transparent p-5 pt-20"
            >
              <span>
                <span className="label text-ivory/60">Fig. 0{i + 1} — {s.kicker}</span>
                <span className="display mt-1 block text-3xl">{s.title}</span>
              </span>
              <Arrow className="mb-2 transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="label truncate text-ivory/50">{s.caption}</p>
            <div className="flex gap-1.5" role="tablist" aria-label="Hero scenes">
              {scenes.map((sc, k) => (
                <button
                  key={sc.src}
                  role="tab"
                  aria-selected={k === i}
                  aria-label={sc.title}
                  onClick={() => setI(k)}
                  className="relative h-6 w-8"
                >
                  <span className={`absolute inset-x-0 top-1/2 h-px transition-colors ${k === i ? "bg-ivory" : "bg-ivory/25"}`} />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
