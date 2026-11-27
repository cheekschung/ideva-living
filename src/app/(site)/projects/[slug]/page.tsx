import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { ProjectVisual } from "@/components/project-visual";
import { Reveal } from "@/components/reveal";
import {Arrow, Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { getContent } from "@/lib/data";

/** Known slugs are prerendered; projects added in the admin render on demand. */
export const instant = false;

export async function generateStaticParams() {
  const { projects } = await getContent();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const p = (await getContent()).projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.name} — ${p.scope}`,
    description: p.summary,
    alternates: { canonical: `/projects/${p.slug}` },
    ...(p.cover ? { openGraph: { images: [{ url: p.cover }] } } : {}),
  };
}

const TBC = "To be confirmed";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const { projects, collections } = await getContent();
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const idx = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(idx + 1) % projects.length];
  const col = collections.find((c) => c.slug === p.collection);
  const gallery = (p.gallery ?? []).filter((g) => g?.src);

  const specs: [string, string][] = [
    ["Project", p.name],
    ["Location", p.location],
    ["Sector", p.sector],
    ["Scope", p.scope],
    ["Material", p.material],
    ["Year", p.year || TBC],
    ["Area / quantities", p.area || TBC],
    ["Products & codes", p.productCodes || TBC],
  ];

  return (
    <>
      <section className="relative min-h-[100svh] bg-ink text-ivory">
        <ProjectVisual variant={p.visual} cover={p.cover} className="absolute inset-0 opacity-90" tag={false} priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-ink/60" />
        {!p.cover && (
          <span className="label absolute right-[var(--gutter)] top-24 bg-ivory/90 px-2 py-1 text-char">Placeholder — replace with project photography</span>
        )}
        <div className="wrap relative flex min-h-[100svh] flex-col justify-end pb-16">
          <Marker className="text-ivory/70">
            <Link href="/projects" className="link-u">
              Projects
            </Link>{" "}
            / {p.sector}
          </Marker>
          <h1 className="display mt-6 text-[clamp(3.2rem,9vw,9rem)]">{p.name}</h1>
          <p className="label mt-4 text-ivory/70">
            {p.scope} · {p.location}
          </p>
        </div>
      </section>

      <section className="wrap grid gap-12 py-24 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Marker n="01">Overview</Marker>
          <Reveal>
            <p className="display mt-8 text-4xl leading-tight md:text-5xl">{p.summary}</p>
          </Reveal>
          {!gallery.length && (
            <p className="mt-8 max-w-lg text-graphite">
              A full case study — the brief, material selection, samples and installation — will be published here once
              project photography and specifications have been confirmed by the IDEVA team.
            </p>
          )}
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <Marker n="02">Material specification</Marker>
          <dl className="mt-8">
            {specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[10rem_1fr] gap-4 border-t border-char/15 py-4">
                <dt className="label pt-0.5 text-ash">{k}</dt>
                <dd className={v === TBC ? "italic text-ash" : ""}>{v}</dd>
              </div>
            ))}
          </dl>
          {col && (
            <Link href={`/collections/${col.slug}`} className="btn btn-line mt-8">
              <span>Explore {col.name}</span> <Arrow />
            </Link>
          )}
        </div>
      </section>

      <section className="wrap pb-24">
        {gallery.length ? (
          <Gallery items={gallery.map((g) => ({ src: g.src, alt: g.alt || p.name, caption: g.caption || p.name }))} />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {["Detail", "Context", "Installation"].map((t) => (
              <div key={t} className="relative aspect-[4/5]">
                <ProjectVisual variant={p.visual} className="absolute inset-0" tag={false} />
                <span className="label absolute inset-x-3 bottom-3 bg-ivory/90 px-2 py-1">Photo placeholder · {t}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {next && next.slug !== p.slug && (
        <Link href={`/projects/${next.slug}`} className="group block bg-char text-ivory">
          <div className="wrap flex items-end justify-between gap-6 py-20">
            <div>
              <p className="label text-ivory/50">Next project</p>
              <p className="display mt-4 text-5xl transition-transform duration-700 group-hover:translate-x-3 md:text-8xl">{next.name}</p>
            </div>
            <Arrow className="mb-6 h-4 w-8" />
          </div>
        </Link>
      )}
      <CtaBand />
    </>
  );
}
