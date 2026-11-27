import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import {Arrow, Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About IDEVA Living",
  description:
    "IDEVA Living builds on more than 20 years of tile expertise through The Three Touch, established 2003 — material consultation, supply and installation for architects, designers, developers and homeowners.",
  alternates: { canonical: "/about" },
};

const audiences = [
  "Architects",
  "Interior designers",
  "Landscape designers",
  "Homeowners",
  "Property developers",
  "Hotels & hospitality groups",
  "Swimming pool contractors",
];

const services = [
  ["Premium pool tiles & mosaics", "/collections/aqua"],
  ["Decorative & artistic tiles", "/collections/arte"],
  ["Antique & vintage-inspired tiles", "/applications/decorative-tiles"],
  ["Terracotta & natural materials", "/applications/terracotta-natural"],
  ["Custom-made tiles for architecture", "/applications/custom-made"],
  ["Consultation & installation", "/contact?intent=consultation"],
];

export default function AboutPage() {
  return (
    <>
      <section className="wrap grid gap-10 pb-20 pt-32 md:pt-40 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Marker>About IDEVA</Marker>
          <h1 className="display mt-8 text-[clamp(3rem,8vw,7.5rem)]">
            Twenty years of tile. <em>A new way to present it.</em>
          </h1>
        </div>
        <p className="self-end text-lg leading-relaxed text-graphite lg:col-span-4">
          IDEVA Living is built on more than two decades in the tile industry through {site.heritage.parent}, established in{" "}
          {site.heritage.founded}.
        </p>
      </section>

      <section className="relative h-[70svh] overflow-hidden bg-bone">
        <Image src="/img/photo/arte-terracotta-cafe.jpg" alt="Counter clad in terracotta-glazed IDEVA ARTE tiles" fill sizes="100vw" className="object-cover" />
      </section>

      <section className="wrap grid gap-12 py-24 md:py-32 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Marker n="01">Philosophy</Marker>
        </div>
        <div className="lg:col-span-8">
          <Reveal>
            <p className="display text-4xl leading-tight md:text-6xl">
              We do not simply sell tiles. We help transform architectural concepts into beautiful, <em className="text-terracotta">functional</em> spaces.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-10 max-w-2xl text-lg leading-relaxed text-graphite">
              That means material expertise before the order, design support while the specification is written, and
              professional installation after it. Our brands — IDEVA and BLEZZ — cover pool, decorative, antique,
              terracotta, natural and custom-made surfaces.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-char py-24 text-ivory md:py-32">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Marker n="02" className="text-ivory/60">
              Timeline
            </Marker>
          </div>
          <ol className="lg:col-span-8">
            {[
              [String(site.heritage.founded), `${site.heritage.parent} is established — the foundation of our tile expertise.`],
              ["20+ years", "Two decades supplying and installing tiles across residential, hospitality, heritage and commercial projects."],
              ["Today", "IDEVA Living: a dedicated architectural surface brand, with the IDEVA and BLEZZ ranges, consultation and installation."],
            ].map(([y, t], i) => (
              <Reveal as="li" key={y} delay={i * 0.08} className="grid gap-4 border-t border-ivory/15 py-8 md:grid-cols-[14rem_1fr]">
                <span className="display text-5xl text-stone">{y}</span>
                <span className="text-lg text-ivory/70 md:pt-3">{t}</span>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap grid gap-12 py-24 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Marker n="03">What we do</Marker>
          <ul className="mt-8">
            {services.map(([s, h], i) => (
              <li key={s} className="border-t border-char/15">
                <Link href={h} className="group flex items-center justify-between gap-4 py-4">
                  <span className="flex gap-4">
                    <span className="label pt-1.5 text-ash">0{i + 1}</span>
                    <span className="display text-2xl md:text-3xl">{s}</span>
                  </span>
                  <Arrow className="shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <Marker n="04">Who we work with</Marker>
          <ul className="mt-8 flex flex-wrap gap-2">
            {audiences.map((a) => (
              <li key={a} className="border border-char/20 px-4 py-2">
                {a}
              </li>
            ))}
          </ul>
          <div className="relative mt-12 aspect-[4/3] overflow-hidden bg-bone">
            <Image src="/img/photo/nature-stone-wall.jpg" alt="Natural stone wall in IDEVA NATURE rubble stone" fill sizes="40vw" className="object-cover" />
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
