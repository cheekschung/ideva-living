import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { ProductExplorer } from "@/components/product-explorer";
import { ProjectVisual } from "@/components/project-visual";
import { Reveal } from "@/components/reveal";
import {Arrow, Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { computeFacets, productsIn } from "@/lib/catalog";
import { getContent } from "@/lib/data";

/** All slugs are prerendered via generateStaticParams; unknown slugs 404. */
export const instant = false;

export async function generateStaticParams() {
  const { collections } = await getContent();
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const c = (await getContent()).collections.find((x) => x.slug === slug);
  if (!c) return {};
  return {
    title: `${c.name} — ${c.short}`,
    description: c.intro,
    alternates: { canonical: `/collections/${c.slug}` },
    openGraph: { images: [{ url: c.hero }] },
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const { collections, products, projects } = await getContent();
  const c = collections.find((x) => x.slug === slug);
  if (!c) notFound();
  const items = productsIn(products, c.slug);
  const related = projects.filter((p) => p.collection === c.slug);
  const others = collections.filter((x) => x.slug !== c.slug).slice(0, 4);
  const names = Object.fromEntries(collections.map((x) => [x.slug, x.name]));

  return (
    <>
      {/* hero: split editorial */}
      <section className="grid min-h-[100svh] grid-cols-1 lg:grid-cols-2">
        <div className="wrap flex flex-col justify-end pb-14 pt-32 lg:mx-0 lg:pr-16">
          <Reveal>
            <Marker>
              <Link href="/collections" className="link-u">
                Collections
              </Link>{" "}
              / {c.kicker}
            </Marker>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="display mt-8 text-[clamp(3.4rem,8vw,8rem)]">{c.name}</h1>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="display mt-2 text-3xl italic text-terracotta">{c.short}</p>
            <p className="mt-8 max-w-lg text-lg leading-relaxed text-graphite">{c.intro}</p>
          </Reveal>
          <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-3">
            {items.length > 0 && (
              <a href="#range" className="btn btn-solid">
                View the range ({items.length}) <Arrow />
              </a>
            )}
            <Link href={`/contact?intent=sample&collection=${c.slug}`} className="btn btn-line">
              <span>Request samples</span>
            </Link>
            {c.catalogue && (
              <a href={c.catalogue} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                <span>Catalogue PDF ↗</span>
              </a>
            )}
          </Reveal>
        </div>
        <div className="relative min-h-[60svh] bg-bone">
          <Image src={c.hero} alt={`${c.name} — ${c.short}`} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          {c.placeholder && <span className="label absolute left-4 top-24 bg-ivory/90 px-2 py-1">Placeholder image — replace with BLEZZ imagery</span>}
        </div>
      </section>

      {/* spec sheet */}
      <section className="wrap grid gap-10 py-24 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Marker n="01">Specification</Marker>
          <p className="mt-6 max-w-sm text-graphite">
            Verified collection data. Detailed technical values for each code are provided with samples and in the catalogue.
          </p>
        </div>
        <dl className="lg:col-span-7 lg:col-start-6">
          {c.facts.map((f, i) => (
            <Reveal key={f.label} delay={i * 0.04} className="grid grid-cols-[8rem_1fr] gap-6 border-t border-char/15 py-5 md:grid-cols-[12rem_1fr]">
              <dt className="label pt-1.5 text-ash">{f.label}</dt>
              <dd className="display text-2xl md:text-3xl">{f.value}</dd>
            </Reveal>
          ))}
          <div className="grid grid-cols-[8rem_1fr] gap-6 border-y border-char/15 py-5 md:grid-cols-[12rem_1fr]">
            <dt className="label pt-1.5 text-ash">Applications</dt>
            <dd className="flex flex-wrap gap-2">
              {c.applications.map((a) => (
                <span key={a} className="border border-char/20 px-3 py-1 text-sm">
                  {a}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </section>

      {c.gallery.length > 0 && (
        <section className="wrap pb-24">
          <Marker n="02">In place</Marker>
          <div className="mt-10">
            <Gallery items={c.gallery} />
          </div>
        </section>
      )}

      {items.length > 0 ? (
        <section id="range" className="scroll-mt-24 bg-bone/50 py-24">
          <div className="wrap">
            <Marker n="03">The range</Marker>
            <h2 className="display mb-12 mt-6 text-5xl md:text-6xl">
              {items.length} surfaces in {c.name}
            </h2>
            <ProductExplorer products={items} facets={computeFacets(products, collections)} collectionNames={names} lockCollection={c.slug} />
          </div>
        </section>
      ) : (
        <section className="wrap pb-24">
          <div className="border border-char/15 p-8 md:p-14">
            <Marker>Range on request</Marker>
            <p className="display mt-6 max-w-3xl text-4xl">
              {c.slug === "custom"
                ? "Send us a drawing, a reference or a fragment of an existing tile — we will develop it with you."
                : "Our team will share the current range, formats and finishes, with samples."}
            </p>
            <Link href={`/contact?intent=${c.slug === "custom" ? "consultation" : "catalogue"}&collection=${c.slug}`} className="btn btn-solid mt-8">
              {c.slug === "custom" ? "Start a custom brief" : "Request the range"} <Arrow />
            </Link>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="wrap py-24">
          <Marker n="04">Specified in</Marker>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {related.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="group block">
                  <ProjectVisual variant={p.visual} cover={p.cover} className="aspect-[4/3]" />
                  <p className="display mt-4 text-3xl">{p.name}</p>
                  <p className="label text-ash">{p.scope}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap border-t border-char/15 py-20">
        <Marker>Continue exploring</Marker>
        <ul className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/collections/${o.slug}`} className="group block">
                <div className="relative aspect-square overflow-hidden bg-bone">
                  <Image src={o.hero} alt="" fill sizes="25vw" className="object-cover transition-transform duration-1000 group-hover:scale-105" />
                </div>
                <p className="display mt-3 text-2xl">{o.name}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand />
    </>
  );
}
