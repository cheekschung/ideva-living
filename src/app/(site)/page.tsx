import Image from "next/image";
import Link from "next/link";
import { HomeHero } from "@/components/home-hero";
import { CollectionIndex } from "@/components/collection-index";
import { Manifesto } from "@/components/manifesto";
import { TileStudio } from "@/components/tile-studio";
import { ProjectVisual } from "@/components/project-visual";
import { Reveal } from "@/components/reveal";
import {Arrow, Dim, Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { productsIn, studioSets } from "@/lib/catalog";
import { solutions } from "@/lib/content";
import { getContent } from "@/lib/data";

const railCodes = ["ID-ARCH006", "OCE-013", "ID-ARTE001", "ID-NATIRE513", "ID-ARCH004", "COR-011", "ID-AQUA005", "ID-ARTE005", "ID-ARCH103", "ID-NATIRE101", "OCE-020", "ID-ARCH117"];

export default async function Home() {
  const { products, collections, projects, settings } = await getContent();
  const picked = railCodes.map((c) => products.find((p) => p.code === c)).filter((p) => p !== undefined);
  const rail = picked.length >= 6 ? picked : products.slice(0, 12);
  const sets = studioSets(products);

  return (
    <>
      <HomeHero lede={settings.heroLede} />

      {/* § 01 — Manifesto */}
      <section className="wrap grid gap-10 py-24 md:py-36 lg:grid-cols-12">
        <Reveal className="lg:col-span-3">
          <Marker n="01">Philosophy</Marker>
        </Reveal>
        <div className="lg:col-span-9">
          <Manifesto text="We don't simply sell tiles. We help architects and owners turn an _idea into a surface — choosing the material, proving it with samples, and installing it so it still performs years from now." />
          <Reveal className="mt-14 grid gap-8 text-graphite sm:grid-cols-3">
            {[
              ["Material expertise", "More than 20 years in tile through The Three Touch, established 2003."],
              ["Design partnership", "Consultation from first concept to the final specification."],
              ["Delivered & installed", "Supply and professional installation, managed by one team."],
            ].map(([t, d]) => (
              <div key={t} className="border-t border-char/15 pt-4">
                <p className="label text-char">{t}</p>
                <p className="mt-2 text-[0.95rem] leading-relaxed">{d}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* § 02 — Collections */}
      <section className="wrap pb-24 md:pb-36">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Marker n="02">Collections</Marker>
            <h2 className="display mt-6 text-5xl md:text-7xl">
              Ways to <em>begin.</em>
            </h2>
          </div>
          <Link href="/collections" className="btn btn-line">
            <span>All {products.length} surfaces</span> <Arrow />
          </Link>
        </div>
        <CollectionIndex
          items={collections.map((c) => ({
            slug: c.slug,
            name: c.name,
            short: c.short,
            kicker: c.kicker,
            hero: c.hero,
            count: productsIn(products, c.slug).length,
          }))}
        />
      </section>

      {/* § 03 — Material rail */}
      <section className="overflow-hidden bg-bone py-24 md:py-32">
        <div className="wrap grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Marker n="03">Make the material the hero</Marker>
            <h2 className="display mt-6 text-5xl md:text-7xl">
              Read a surface <em>up close.</em>
            </h2>
          </div>
          <p className="max-w-md self-end text-graphite lg:col-span-4 lg:col-start-9">
            Every swatch here is an actual IDEVA product, shown with its catalogue code. Add any of them to your sample
            tray — we will send the physical tiles.
          </p>
        </div>
        <ul className="no-scrollbar mt-14 flex snap-x gap-5 overflow-x-auto px-[var(--gutter)] pb-4">
          {rail.map((p, i) => (
            <li key={p.code} className="w-[62vw] shrink-0 snap-start sm:w-[34vw] lg:w-[22vw]">
              <Reveal delay={Math.min(i, 5) * 0.06}>
                <figure className="group">
                  <div className="relative aspect-[3/4] overflow-hidden bg-stone">
                    <Image src={p.image} alt={`${p.code} — ${p.series}`} fill sizes="(min-width:1024px) 22vw, 60vw" className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-arch)] group-hover:scale-110" />
                  </div>
                  <Dim className="mt-3">{p.size ?? p.thickness ?? p.material}</Dim>
                  <figcaption className="mt-2 flex items-baseline justify-between">
                    <span className="display text-2xl">{p.code}</span>
                    <span className="label text-ash">{p.series}</span>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* § 04 — Tile Studio teaser */}
      <section className="bg-ink pt-24 text-ivory md:pt-32">
        <div className="wrap mb-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Marker n="04" className="text-ivory/60">
              Tile Studio
            </Marker>
            <h2 className="display mt-6 text-5xl md:text-7xl">
              See it under <em className="text-stone">water</em> first.
            </h2>
          </div>
          <div className="self-end lg:col-span-4 lg:col-start-9">
            <p className="text-ivory/60">
              Change the finish, joint and light on a live pool. Blend up to four tiles into your own mosaic, then send it
              to us as a sample request.
            </p>
            <Link href="/studio" className="btn btn-line mt-6 text-ivory">
              <span>Open the full studio</span> <Arrow />
            </Link>
          </div>
        </div>
        <TileStudio {...sets} compact />
      </section>

      {/* § 05 — Applications */}
      <section className="wrap py-24 md:py-36">
        <Marker n="05">Applications</Marker>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {solutions.map((s, i) => (
            <Reveal key={s.slug} delay={i * 0.08} className={i % 2 ? "lg:mt-24" : ""}>
              <Link href={`/applications/${s.slug}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-bone">
                  <Image src={s.hero} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-arch)] group-hover:scale-105" />
                  <span className="label absolute left-4 top-4 bg-ivory/90 px-2 py-1">{s.kicker}</span>
                </div>
                <h3 className="display mt-4 text-3xl">{s.title.replace(" Solutions", "")}</h3>
                <p className="mt-2 text-sm leading-relaxed text-graphite">{s.lede}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* § 06 — Projects */}
      <section className="bg-char py-24 text-ivory md:py-36">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Marker n="06" className="text-ivory/60">
                Selected projects
              </Marker>
              <h2 className="display mt-6 text-5xl md:text-7xl">
                Palaces, temples, <em className="text-stone">resorts.</em>
              </h2>
            </div>
            <Link href="/projects" className="btn btn-line text-ivory">
              <span>All projects</span> <Arrow />
            </Link>
          </div>
          <ul className="mt-14 grid gap-x-6 gap-y-14 md:grid-cols-6">
            {projects.slice(0, 5).map((p, i) => (
              <Reveal
                as="li"
                key={p.slug}
                delay={(i % 3) * 0.08}
                className={["md:col-span-4", "md:col-span-2 md:mt-40", "md:col-span-2", "md:col-span-2 md:mt-20", "md:col-span-2"][i]}
              >
                <Link href={`/projects/${p.slug}`} className="group block">
                  <ProjectVisual variant={p.visual} cover={p.cover} className={`${i === 0 ? "aspect-[16/10]" : "aspect-[4/5]"} transition-opacity duration-500 group-hover:opacity-80`} />
                  <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-ivory/15 pt-3">
                    <h3 className="display text-2xl md:text-3xl">{p.name}</h3>
                    <span className="label shrink-0 text-ivory/50">{p.sector}</span>
                  </div>
                  <p className="label mt-1 text-ivory/50">
                    {p.scope} · {p.location}
                  </p>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* § 07 — Process */}
      <section className="wrap py-24 md:py-36">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Marker n="07">How we work</Marker>
            <h2 className="display mt-6 text-5xl md:text-6xl">
              From drawing <em>to grout line.</em>
            </h2>
          </div>
          <ol className="lg:col-span-7 lg:col-start-6">
            {[
              ["Consult", "We start with your drawings, the space and how it will be used."],
              ["Specify", "Collections, formats, finishes and slip ratings matched to each area."],
              ["Sample", "Physical samples so colour is judged in real light — not on a screen."],
              ["Customise", "Where nothing existing fits, we develop custom-made tiles."],
              ["Supply & install", "Delivery and professional installation, coordinated by our team."],
            ].map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.05} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-char/15 py-6 md:grid-cols-[4rem_14rem_1fr]">
                <span className="label pt-2 text-ash">{String(i + 1).padStart(2, "0")}</span>
                <span className="display text-3xl">{t}</span>
                <span className="col-start-2 text-graphite md:col-start-3 md:pt-1">{d}</span>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
