import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductExplorer } from "@/components/product-explorer";
import { Reveal } from "@/components/reveal";
import {Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { computeFacets, productsIn, type Product } from "@/lib/catalog";
import { getContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Collections — Pool, Decorative, Porcelain, Stone & Terracotta Tiles",
  description:
    "Explore IDEVA AQUA pool tiles, ARTE decorative ceramics, ARCH porcelain, NATURE stone, terracotta, terrazzo, BLEZZ and custom-made tiles. Filter by application, material, colour, size and style.",
  alternates: { canonical: "/collections" },
};

/** Interleave series so the first screen shows the breadth of the library. */
function interleave(products: Product[]) {
  const groups = Object.values(Object.groupBy(products, (p) => p.series)) as Product[][];
  const out: Product[] = [];
  for (let i = 0; out.length < products.length; i++) groups.forEach((g) => g[i] && out.push(g[i]));
  return out;
}

export default async function CollectionsPage() {
  const { products, collections } = await getContent();
  const names = Object.fromEntries(collections.map((c) => [c.slug, c.name]));
  return (
    <>
      <section className="wrap pb-16 pt-32 md:pt-40">
        <Marker>Collections</Marker>
        <h1 className="display mt-8 max-w-5xl text-[clamp(3rem,8vw,7.5rem)]">
          A library of surfaces, <em>catalogued.</em>
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-graphite">
          {products.length} IDEVA surfaces with their catalogue codes. Filter by where it will go, what it is made of and
          how it should look — then collect samples as you browse.
        </p>
      </section>

      <section className="wrap pb-20">
        <ul className="no-scrollbar -mx-[var(--gutter)] flex snap-x gap-4 overflow-x-auto px-[var(--gutter)] pb-2">
          {collections.map((c, i) => (
            <li key={c.slug} className="w-56 shrink-0 snap-start md:w-64">
              <Reveal delay={i * 0.04}>
                <Link href={`/collections/${c.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-bone">
                    <Image src={c.hero} alt="" fill sizes="256px" className="object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
                  </div>
                  <p className="display mt-3 text-2xl">{c.name}</p>
                  <p className="label text-ash">
                    {c.short} · {productsIn(products, c.slug).length || "On request"}
                  </p>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pb-28" id="explore">
        <ProductExplorer products={interleave(products)} facets={computeFacets(products, collections)} collectionNames={names} />
      </section>
      <CtaBand title="Can't find the exact surface?" />
    </>
  );
}
