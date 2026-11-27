import Link from "next/link";
import { site } from "@/lib/site";
import { getContent } from "@/lib/data";
import { solutions } from "@/lib/content";

export async function Footer() {
  const { collections, settings: s } = await getContent();
  return (
    <footer className="bg-ink text-ivory/80">
      <div className="wrap pt-20">
        <p className="display text-[clamp(3.5rem,13vw,13rem)] leading-[0.85] text-ivory">
          Beyond the <em className="text-stone">Surface.</em>
        </p>
        <div className="mt-16 grid grid-cols-2 gap-10 border-t border-ivory/10 pt-10 text-sm md:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-2">
            <p className="label text-ivory/40">Studio</p>
            <address className="mt-4 not-italic leading-relaxed">
              {site.legalName}
              <br />
              {s.addressEn}
            </address>
            <p className="mt-3 text-ivory/50">{s.hours}</p>
            <a href={s.mapUrl} target="_blank" rel="noopener noreferrer" className="link-u mt-3 inline-block">
              Open in Google Maps ↗
            </a>
          </div>
          <div>
            <p className="label text-ivory/40">Collections</p>
            <ul className="mt-4 space-y-2">
              {collections.map((c) => (
                <li key={c.slug}>
                  <Link href={`/collections/${c.slug}`} className="link-u">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label text-ivory/40">Applications</p>
            <ul className="mt-4 space-y-2">
              {solutions.map((s) => (
                <li key={s.slug}>
                  <Link href={`/applications/${s.slug}`} className="link-u">
                    {s.title.replace(" Solutions", "")}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/studio" className="link-u">
                  Tile Studio
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="label text-ivory/40">Company</p>
            <ul className="mt-4 space-y-2">
              {[
                ["About", "/about"],
                ["Projects", "/projects"],
                ["Journal", "/journal"],
                ["Catalogues", "/contact?intent=catalogue"],
                ["Contact", "/contact"],
              ].map(([l, h]) => (
                <li key={h}>
                  <Link href={h} className="link-u">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label text-ivory/40">Contact</p>
            <ul className="mt-4 space-y-2">
              {s.phones.map((p) => (
                <li key={p.href}>
                  <a href={p.href} className="link-u">
                    {p.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${s.email}`} className="link-u break-all">
                  {s.email}
                </a>
              </li>
              <li>
                <a href={s.lineUrl} target="_blank" rel="noopener noreferrer" className="link-u">
                  LINE ↗
                </a>
              </li>
              {s.social.map((x) => (
                <li key={x.href}>
                  <a href={x.href} target="_blank" rel="noopener noreferrer" className="link-u">
                    {x.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="label mt-16 flex flex-col justify-between gap-3 border-t border-ivory/10 py-8 text-ivory/40 md:flex-row">
          <span>© {site.legalName}</span>
          <span>Tile expertise since {site.heritage.founded} · {site.heritage.parent}</span>
        </div>
      </div>
    </footer>
  );
}
