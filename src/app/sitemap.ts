import type { MetadataRoute } from "next";
import { solutions } from "@/lib/content";
import { getContent } from "@/lib/data";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { collections, projects, articles } = await getContent();
  const paths = [
    "",
    "/collections",
    "/applications",
    "/studio",
    "/projects",
    "/about",
    "/journal",
    "/contact",
    ...collections.map((c) => `/collections/${c.slug}`),
    ...solutions.map((s) => `/applications/${s.slug}`),
    ...projects.map((p) => `/projects/${p.slug}`),
    ...articles.map((a) => `/journal/${a.slug}`),
  ];
  return paths.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
