import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import {Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { getContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Journal — Insights on Tiles, Pools & Materials",
  description: "Specification notes and material insights from IDEVA Living: slip ratings, pool tile formats, terracotta and more.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage() {
  const { articles } = await getContent();
  const [lead, ...rest] = articles;
  if (!lead) return null;
  return (
    <>
      <section className="wrap pb-14 pt-32 md:pt-40">
        <Marker>Journal</Marker>
        <h1 className="display mt-8 text-[clamp(3rem,8vw,7.5rem)]">
          Notes on <em>material.</em>
        </h1>
      </section>
      <section className="wrap pb-28">
        <Link href={`/journal/${lead.slug}`} className="group grid gap-8 border-t border-char/15 pt-10 md:grid-cols-12">
          <div className="relative aspect-[16/10] overflow-hidden bg-bone md:col-span-7">
            <Image src={lead.image} alt="" fill sizes="60vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <p className="label text-terracotta">
              {lead.category} · {lead.readTime}
            </p>
            <h2 className="display mt-4 text-5xl">{lead.title}</h2>
            <p className="mt-4 text-graphite">{lead.dek}</p>
          </div>
        </Link>
        <ul className="mt-16 grid gap-10 md:grid-cols-2">
          {rest.map((a, i) => (
            <Reveal as="li" key={a.slug} delay={i * 0.08}>
              <Link href={`/journal/${a.slug}`} className="group block border-t border-char/15 pt-8">
                <div className="relative aspect-[16/10] overflow-hidden bg-bone">
                  <Image src={a.image} alt="" fill sizes="50vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
                </div>
                <p className="label mt-5 text-terracotta">
                  {a.category} · {a.readTime}
                </p>
                <h2 className="display mt-3 text-4xl">{a.title}</h2>
                <p className="mt-3 text-graphite">{a.dek}</p>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>
      <CtaBand />
    </>
  );
}
