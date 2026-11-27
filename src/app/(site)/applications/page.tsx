import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import {Arrow, Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { solutions } from "@/lib/content";

export const metadata: Metadata = {
  title: "Applications — Pools, Decorative, Terracotta & Custom Tiles",
  description: "Swimming pool solutions, decorative and antique tiles, terracotta and natural materials, and custom-made tiles — specified, supplied and installed.",
  alternates: { canonical: "/applications" },
};

export default function ApplicationsPage() {
  return (
    <>
      <section className="wrap pb-12 pt-32 md:pt-40">
        <Marker>Applications</Marker>
        <h1 className="display mt-8 max-w-5xl text-[clamp(3rem,8vw,7.5rem)]">
          Start from the <em>space,</em> not the tile.
        </h1>
      </section>
      <section className="wrap pb-28">
        {solutions.map((s, i) => (
          <Reveal key={s.slug}>
            <Link href={`/applications/${s.slug}`} className="group grid gap-6 border-t border-char/15 py-10 md:grid-cols-12 md:items-center">
              <span className="label text-ash md:col-span-1">0{i + 1}</span>
              <div className="md:col-span-5">
                <p className="label text-terracotta">{s.kicker}</p>
                <h2 className="display mt-2 text-4xl transition-transform duration-700 group-hover:translate-x-2 md:text-6xl">{s.title}</h2>
                <p className="mt-4 max-w-md text-graphite">{s.lede}</p>
              </div>
              <div className="relative aspect-[16/9] overflow-hidden bg-bone md:col-span-5 md:col-start-8">
                <Image src={s.hero} alt="" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
              </div>
              <Arrow className="hidden md:col-span-1 md:block md:justify-self-end" />
            </Link>
          </Reveal>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
