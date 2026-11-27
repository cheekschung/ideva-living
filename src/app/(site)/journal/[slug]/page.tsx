import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {Arrow, Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { getContent } from "@/lib/data";
import { site } from "@/lib/site";

/** All slugs are prerendered via generateStaticParams; unknown slugs 404. */
export const instant = false;

export async function generateStaticParams() {
  const { articles } = await getContent();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const a = (await getContent()).articles.find((x) => x.slug === slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.dek,
    alternates: { canonical: `/journal/${a.slug}` },
    openGraph: { type: "article", images: [{ url: a.image }] },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const { articles } = await getContent();
  const a = articles.find((x) => x.slug === slug);
  if (!a) notFound();
  const others = articles.filter((x) => x.slug !== a.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.dek,
    image: `${site.url}${a.image}`,
    publisher: { "@type": "Organization", name: site.name },
  };

  return (
    <>
      <article>
        <header className="wrap pb-12 pt-32 md:pt-40">
          <Marker>
            <Link href="/journal" className="link-u">
              Journal
            </Link>{" "}
            / {a.category}
          </Marker>
          <h1 className="display mt-8 max-w-5xl text-[clamp(2.8rem,7vw,6.5rem)]">{a.title}</h1>
          <p className="mt-6 max-w-2xl text-xl text-graphite">{a.dek}</p>
          <p className="label mt-6 text-ash">IDEVA Living Studio · {a.readTime} read</p>
        </header>
        <div className="relative mx-[var(--gutter)] aspect-[21/9] overflow-hidden bg-bone">
          <Image src={a.image} alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
        <div className="wrap grid py-20 lg:grid-cols-12">
          <div className="space-y-6 text-lg leading-relaxed text-graphite lg:col-span-7 lg:col-start-4">
            {a.body.map((b, i) => (
              <div key={i}>
                {b.h && <h2 className="display mb-3 mt-10 text-3xl text-char">{b.h}</h2>}
                <p className={i === 0 ? "text-xl text-char" : ""}>{b.p}</p>
              </div>
            ))}
          </div>
        </div>
      </article>
      <section className="wrap border-t border-char/15 py-16">
        <Marker>Read next</Marker>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/journal/${o.slug}`} className="group flex items-center justify-between gap-6 border-b border-char/15 py-6">
                <span className="display text-3xl">{o.title}</span>
                <Arrow className="shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CtaBand />
    </>
  );
}
