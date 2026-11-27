import Image from "next/image";
import { Reveal } from "./reveal";

/** Mono section marker, e.g. "§ 02 — Collections" */
export function Marker({ n, children, className = "" }: { n?: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={`label flex items-center gap-3 ${className}`}>
      {n && <span className="opacity-50">§ {n}</span>}
      <span className="h-px w-8 bg-current opacity-30" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Architectural dimension line with end ticks. */
export function Dim({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`label flex items-center gap-3 opacity-60 ${className}`} aria-hidden>
      <span className="h-2.5 w-px bg-current" />
      <span className="h-px flex-1 bg-current opacity-50" />
      <span className="whitespace-nowrap">{children}</span>
      <span className="h-px flex-1 bg-current opacity-50" />
      <span className="h-2.5 w-px bg-current" />
    </div>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 10" className={`h-2.5 w-5 ${className}`} fill="none" stroke="currentColor" aria-hidden>
      <path d="M0 5h19M14 0.5 19 5l-5 4.5" />
    </svg>
  );
}

export function PageHero({
  marker,
  title,
  lede,
  image,
  imageAlt = "",
  caption,
}: {
  marker: string;
  title: React.ReactNode;
  lede?: string;
  image?: string;
  imageAlt?: string;
  caption?: string;
}) {
  return (
    <section className="wrap grid grid-cols-1 gap-10 pb-16 pt-32 md:pt-40 lg:grid-cols-12 lg:pb-24">
      <div className="lg:col-span-7">
        <Reveal>
          <Marker>{marker}</Marker>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="display mt-8 text-[clamp(3rem,8vw,7.5rem)]">{title}</h1>
        </Reveal>
        {lede && (
          <Reveal delay={0.16}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-graphite">{lede}</p>
          </Reveal>
        )}
      </div>
      {image && (
        <Reveal delay={0.2} className="lg:col-span-4 lg:col-start-9">
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden bg-bone">
              <Image src={image} alt={imageAlt} fill priority sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
            </div>
            {caption && <figcaption className="label mt-3 text-ash">{caption}</figcaption>}
          </figure>
        </Reveal>
      )}
    </section>
  );
}

/** Clearly-marked placeholder notice for imagery still to be supplied. */
export function PlaceholderTag({ children = "Placeholder — replace with project photography" }: { children?: React.ReactNode }) {
  return (
    <span className="label absolute left-3 top-3 z-10 bg-ivory/90 px-2 py-1 text-[0.625rem] text-char">{children}</span>
  );
}
