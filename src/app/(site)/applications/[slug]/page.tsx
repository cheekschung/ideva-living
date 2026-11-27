import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectVisual } from "@/components/project-visual";
import { Reveal } from "@/components/reveal";
import { TileStudio } from "@/components/tile-studio";
import {Arrow, Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { productsIn, studioSets } from "@/lib/catalog";
import { solutionBySlug, solutions } from "@/lib/content";
import { getContent } from "@/lib/data";

/** All slugs are prerendered via generateStaticParams; unknown slugs 404. */
export const instant = false;

export function generateStaticParams() {
  return solutions.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = solutionBySlug((await params).slug);
  if (!s) return {};
  return { title: s.title, description: s.lede, alternates: { canonical: `/applications/${s.slug}` }, openGraph: { images: [{ url: s.hero }] } };
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const s = solutionBySlug((await params).slug);
  if (!s) notFound();
  const { collections, products, projects } = await getContent();
  const cols = s.collections.map((c) => collections.find((x) => x.slug === c)).filter((x) => x !== undefined);
  const projs = s.projects.map((p) => projects.find((x) => x.slug === p)).filter((x) => x !== undefined);

  return (
    <>
      <section className="relative flex min-h-[92svh] items-end overflow-hidden bg-ink text-ivory">
        <Image src={s.hero} alt="" fill priority sizes="100vw" className="object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/40" />
        <div className="wrap relative w-full pb-16">
          <Marker className="text-ivory/70">
            <Link href="/applications" className="link-u">
              Applications
            </Link>{" "}
            / {s.kicker}
          </Marker>
          <h1 className="display mt-6 max-w-5xl text-[clamp(3.2rem,8vw,8rem)]">{s.title}</h1>
          <p className="mt-6 max-w-xl text-lg text-ivory/75">{s.lede}</p>
        </div>
      </section>

      <section className="wrap grid gap-12 py-24 lg:grid-cols-12">
        <div className="space-y-6 text-lg leading-relaxed text-graphite lg:col-span-6">
          {s.body.map((p, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <p className={i === 0 ? "display text-3xl leading-snug text-char" : ""}>{p}</p>
            </Reveal>
          ))}
        </div>
        <ul className="lg:col-span-5 lg:col-start-8">
          {s.points.map((p, i) => (
            <Reveal as="li" key={p.title} delay={i * 0.06} className="border-t border-char/15 py-6">
              <p className="display text-2xl">{p.title}</p>
              <p className="mt-2 text-graphite">{p.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {s.slug === "swimming-pools" && (
        <section className="bg-ink text-ivory">
          <div className="wrap py-14">
            <Marker className="text-ivory/60">Try finishes on a pool</Marker>
          </div>
          <TileStudio {...studioSets(products)} compact />
        </section>
      )}

      <section className="wrap py-24">
        <Marker n="01">Recommended collections</Marker>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {cols.map((c) => (
            <li key={c.slug}>
              <Link href={`/collections/${c.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-bone">
                  <Image src={c.hero} alt="" fill sizes="33vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
                </div>
                <div className="mt-4 flex items-baseline justify-between">
                  <p className="display text-3xl">{c.name}</p>
                  <span className="label text-ash">{productsIn(products, c.slug).length || "On request"}</span>
                </div>
                <p className="text-sm text-graphite">{c.short}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {projs.length > 0 && (
        <section className="bg-char py-24 text-ivory">
          <div className="wrap">
            <Marker n="02" className="text-ivory/60">
              Related projects
            </Marker>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {projs.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}`} className="group block">
                    <ProjectVisual variant={p.visual} cover={p.cover} className="aspect-[4/3]" />
                    <p className="display mt-4 text-3xl">{p.name}</p>
                    <p className="label flex items-center gap-2 text-ivory/50">
                      {p.scope} <Arrow />
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
