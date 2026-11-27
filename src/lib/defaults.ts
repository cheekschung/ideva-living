import { collections as defaultCollections, products as defaultProducts, type Collection, type Product } from "./catalog";
import { articles as defaultArticles, projects as defaultProjects, type Article, type Project } from "./content";
import { site } from "./site";

/** Shared, client-safe content helpers and built-in defaults (no server-only imports). */

export type Link = { label: string; href: string };

export type Settings = {
  heroLede: string;
  phones: Link[];
  email: string;
  lineUrl: string;
  hours: string;
  addressEn: string;
  addressTh: string;
  mapUrl: string;
  social: Link[];
};

export type Content = {
  settings: Settings;
  collections: Collection[];
  products: Product[];
  projects: Project[];
  articles: Article[];
  source: "database" | "defaults" | "mixed";
};

export const defaultSettings: Settings = {
  heroLede:
    "Pool mosaics, decorative and antique tiles, terracotta, natural stone and custom-made surfaces — specified with architects, supplied and installed by one team.",
  phones: site.contact.phones.map((p) => ({ ...p })),
  email: site.contact.email,
  lineUrl: site.contact.line.href,
  hours: site.contact.hours,
  addressEn: site.contact.address.en,
  addressTh: site.contact.address.th,
  mapUrl: site.contact.map,
  social: site.social.map((s) => ({ ...s })),
};

/* ---------- article body <-> editable text ---------- */

export function bodyToText(body: Article["body"]) {
  return body.map((b) => (b.h ? `## ${b.h}\n${b.p}` : b.p)).join("\n\n");
}
export function textToBody(text: string): Article["body"] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const m = block.match(/^##\s+(.+)\n?([\s\S]*)$/);
      return m ? { h: m[1].trim(), p: m[2].trim() } : { p: block };
    });
}

/* ---------- defaults as database rows (used by "Import" in the admin) ---------- */

export type Kind = "settings" | "collection" | "product" | "project" | "article";
export type Row = { kind: Kind; slug: string; data: Record<string, unknown>; sort: number; published: boolean };

export function defaultRows(): Row[] {
  const rows: Row[] = [{ kind: "settings", slug: "site", data: defaultSettings, sort: 0, published: true }];
  defaultCollections.forEach((c, i) => rows.push({ kind: "collection", slug: c.slug, data: { ...c }, sort: i, published: true }));
  defaultProducts.forEach((p, i) => rows.push({ kind: "product", slug: p.slug, data: { ...p }, sort: i, published: true }));
  defaultProjects.forEach((p, i) => rows.push({ kind: "project", slug: p.slug, data: { ...p }, sort: i, published: true }));
  defaultArticles.forEach((a, i) =>
    rows.push({ kind: "article", slug: a.slug, data: { ...a, body: bodyToText(a.body) }, sort: i, published: true }),
  );
  return rows;
}

