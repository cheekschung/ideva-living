import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { collections as defaultCollections, products as defaultProducts, type Collection, type Product } from "./catalog";
import { articles as defaultArticles, projects as defaultProjects, type Article, type Project } from "./content";

/**
 * Content source of truth.
 * Reads editable content from Supabase `public.entries` (managed in /admin).
 * For any kind that has never been imported, the built-in defaults are used,
 * so the site keeps working before — and independently of — the database.
 */

export { defaultSettings, bodyToText, textToBody, defaultRows } from "./defaults";
export type { Link, Settings, Content, Kind, Row } from "./defaults";
import { defaultSettings, textToBody, type Content, type Kind, type Settings } from "./defaults";

/* ---------- loading ---------- */

type DbRow = { kind: Kind; slug: string; data: Record<string, unknown>; sort: number; published: boolean };

async function loadRows(): Promise<DbRow[] | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  try {
    const sb = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await sb.from("entries").select("kind,slug,data,sort,published").order("sort").limit(5000);
    if (error) return null; // e.g. table not created yet
    return data as DbRow[];
  } catch {
    return null;
  }
}

const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");

  const rows = await loadRows();
  const of = (k: Kind) => (rows ?? []).filter((r) => r.kind === k);
  const live = (k: Kind) => of(k).filter((r) => r.published);
  const has = (k: Kind) => of(k).length > 0;

  const settingsRow = of("settings")[0];
  const settings: Settings = settingsRow ? { ...defaultSettings, ...(settingsRow.data as Partial<Settings>) } : defaultSettings;

  const collections: Collection[] = has("collection")
    ? live("collection").map((r) => ({
        ...(r.data as unknown as Collection),
        slug: r.slug,
        facts: arr(r.data.facts),
        gallery: arr(r.data.gallery),
        applications: arr(r.data.applications),
      }))
    : defaultCollections;

  const products: Product[] = has("product")
    ? live("product").map((r) => ({
        ...(r.data as unknown as Product),
        slug: r.slug,
        code: str(r.data.code, r.slug.toUpperCase()),
        applications: arr(r.data.applications),
      }))
    : defaultProducts;

  const projects: Project[] = has("project")
    ? live("project").map((r) => ({ ...(r.data as unknown as Project), slug: r.slug, gallery: arr(r.data.gallery) }))
    : defaultProjects;

  const articles: Article[] = has("article")
    ? live("article").map((r) => ({
        ...(r.data as unknown as Article),
        slug: r.slug,
        body: typeof r.data.body === "string" ? textToBody(r.data.body) : arr(r.data.body),
      }))
    : defaultArticles;

  const kinds: Kind[] = ["settings", "collection", "product", "project", "article"];
  const n = kinds.filter(has).length;
  return { settings, collections, products, projects, articles, source: n === 0 ? "defaults" : n === kinds.length ? "database" : "mixed" };
}
