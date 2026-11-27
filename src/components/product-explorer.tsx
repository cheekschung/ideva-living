"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { colourHex, type ColourFamily, type Product } from "@/lib/catalog";
import { DURATION, EASE_DRAWER, EASE_OUT } from "@/lib/motion";
import { useSampleTray } from "./sample-tray";
import { useScrollLock } from "./smooth-scroll";
import { Arrow, Dim } from "./ui";

type FacetKey = "collection" | "application" | "material" | "colour" | "size" | "style";
type Facets = {
  collection: { value: string; label: string }[];
  application: string[];
  material: string[];
  colour: ColourFamily[];
  size: string[];
  style: string[];
};

const sizeOf = (p: Product) => p.size ?? (p.thickness ? `${p.thickness} thick` : "");

const match: Record<FacetKey, (p: Product, v: string) => boolean> = {
  collection: (p, v) => p.collection === v,
  application: (p, v) => p.applications.includes(v as never),
  material: (p, v) => p.material === v,
  colour: (p, v) => p.colour === v,
  size: (p, v) => sizeOf(p) === v,
  style: (p, v) => p.style === v,
};

const LABELS: Record<FacetKey, string> = {
  collection: "Collection",
  application: "Application",
  material: "Material",
  colour: "Colour",
  size: "Size",
  style: "Style",
};

export function ProductExplorer({
  products,
  facets,
  collectionNames,
  lockCollection,
}: {
  products: Product[];
  facets: Facets;
  collectionNames: Record<string, string>;
  lockCollection?: string;
}) {
  const [sel, setSel] = useState<Record<FacetKey, string[]>>({
    collection: [], application: [], material: [], colour: [], size: [], style: [],
  });
  const [open, setOpen] = useState<Product | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [limit, setLimit] = useState(24);

  // Pre-select from ?collection= / ?application= on the client only.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const next = { ...sel };
    let changed = false;
    (Object.keys(next) as FacetKey[]).forEach((k) => {
      const v = q.get(k);
      if (v) {
        next[k] = [v];
        changed = true;
      }
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read initial filters from URL once
    if (changed) setSel(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(
    () =>
      products.filter((p) =>
        (Object.keys(sel) as FacetKey[]).every((k) => !sel[k].length || sel[k].some((v) => match[k](p, v))),
      ),
    [products, sel],
  );

  const count = (k: FacetKey, v: string) =>
    products.filter(
      (p) =>
        match[k](p, v) &&
        (Object.keys(sel) as FacetKey[]).every((o) => o === k || !sel[o].length || sel[o].some((x) => match[o](p, x))),
    ).length;

  const toggle = (k: FacetKey, v: string) => {
    setLimit(24);
    setSel((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  };
  const active = (Object.keys(sel) as FacetKey[]).flatMap((k) => sel[k].map((v) => [k, v] as const));
  const keys: FacetKey[] = lockCollection
    ? ["application", "material", "colour", "size", "style"]
    : ["collection", "application", "material", "colour", "size", "style"];

  const panel = (
    <div className="space-y-8">
      {keys.map((k) => {
        const opts: { value: string; label: string }[] =
          k === "collection" ? facets.collection : (facets[k] as string[]).map((v) => ({ value: v, label: v }));
        const usable = opts.filter((o) => count(k, o.value) > 0 || sel[k].includes(o.value));
        if (usable.length < 2 && !sel[k].length) return null;
        return (
          <fieldset key={k}>
            <legend className="label mb-3 text-ash">{LABELS[k]}</legend>
            {k === "colour" ? (
              <div className="flex flex-wrap gap-2">
                {usable.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => toggle(k, o.value)}
                    aria-pressed={sel[k].includes(o.value)}
                    aria-label={`${o.label} (${count(k, o.value)})`}
                    title={o.label}
                    className={`h-7 w-7 border transition-transform hover:scale-110 ${sel[k].includes(o.value) ? "border-char outline outline-1 outline-offset-2 outline-char" : "border-char/15"}`}
                    style={{ background: colourHex[o.value as ColourFamily] }}
                  />
                ))}
              </div>
            ) : (
              <ul className="space-y-1.5">
                {usable.map((o) => {
                  const on = sel[k].includes(o.value);
                  return (
                    <li key={o.value}>
                      <button onClick={() => toggle(k, o.value)} aria-pressed={on} className="group flex w-full items-center gap-3 text-left text-sm">
                        <span className={`grid h-3.5 w-3.5 place-items-center border ${on ? "border-char bg-char" : "border-char/30 group-hover:border-char"}`}>
                          {on && <span className="h-1.5 w-1.5 bg-ivory" />}
                        </span>
                        <span className={on ? "text-char" : "text-graphite"}>{o.label}</span>
                        <span className="label ml-auto text-ash">{count(k, o.value)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </fieldset>
        );
      })}
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <aside className="hidden lg:col-span-3 lg:block">
        <div className="no-scrollbar sticky top-28 max-h-[calc(100svh-8rem)] overflow-y-auto pb-10">{panel}</div>
      </aside>

      <div className="lg:col-span-9">
        <div className="mb-6 flex flex-wrap items-center gap-3 border-b border-char/15 pb-4">
          <p className="label mr-auto" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "surface" : "surfaces"}
          </p>
          {active.map(([k, v]) => (
            <button key={k + v} onClick={() => toggle(k, v)} className="label flex items-center gap-2 border border-char/20 px-2.5 py-1 hover:border-char">
              {k === "collection" ? collectionNames[v] : v} <span aria-hidden>×</span>
              <span className="sr-only">Remove filter</span>
            </button>
          ))}
          {active.length > 0 && (
            <button onClick={() => setSel({ collection: [], application: [], material: [], colour: [], size: [], style: [] })} className="label link-u">
              Clear all
            </button>
          )}
          <button onClick={() => setDrawer(true)} className="btn btn-solid py-2 text-xs lg:hidden">
            Filters {active.length ? `(${active.length})` : ""}
          </button>
        </div>

        <motion.ul layout className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.slice(0, limit).map((p) => (
              <motion.li
                layout
                key={p.code}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, ease: [0.2, 0.7, 0.1, 1] }}
              >
                <ProductCard p={p} onOpen={() => setOpen(p)} collectionName={collectionNames[p.collection]} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        {filtered.length === 0 && (
          <p className="py-20 text-center text-graphite">
            No surfaces match all of these filters. <button className="link-u text-char" onClick={() => setSel({ collection: [], application: [], material: [], colour: [], size: [], style: [] })}>Clear filters</button> or{" "}
            <Link href="/contact?intent=consultation" className="link-u text-char">ask a specialist</Link>.
          </p>
        )}
        {filtered.length > limit && (
          <div className="mt-14 text-center">
            <button onClick={() => setLimit((l) => l + 24)} className="btn btn-line">
              <span>Show more ({filtered.length - limit})</span>
            </button>
          </div>
        )}
      </div>

      {/* mobile filter drawer */}
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: DURATION.ui, ease: EASE_OUT }}>
            <button aria-label="Close filters" className="absolute inset-0 bg-ink/50" onClick={() => setDrawer(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              className="absolute inset-y-0 right-0 w-[86vw] max-w-sm overflow-y-auto bg-ivory p-6"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: DURATION.drawer, ease: EASE_DRAWER }}
            >
              <div className="mb-8 flex items-center justify-between">
                <p className="label">Filters</p>
                <button onClick={() => setDrawer(false)} className="label link-u">
                  Show {filtered.length}
                </button>
              </div>
              {panel}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProductDrawer product={open} onClose={() => setOpen(null)} collectionName={open ? collectionNames[open.collection] : ""} />
    </div>
  );
}

function ProductCard({ p, onOpen, collectionName }: { p: Product; onOpen: () => void; collectionName: string }) {
  const { has, toggle } = useSampleTray();
  return (
    <article className="group">
      <button onClick={onOpen} className="block w-full text-left" aria-label={`View ${p.code}`}>
        <div className="relative aspect-square overflow-hidden bg-bone">
          <Image src={p.image} alt={`${p.code} — ${p.series}, ${p.colour.toLowerCase()}`} fill sizes="(min-width:768px) 25vw, 50vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-arch)] group-hover:scale-110" />
          <span className="label absolute bottom-3 left-3 bg-ivory/90 px-2 py-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100">View detail</span>
        </div>
      </button>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <p className="display text-xl leading-tight md:text-2xl">{p.code}</p>
          <p className="label mt-1 text-ash">
            {collectionName} · {p.series}
          </p>
          <p className="mt-1 text-xs text-graphite">{sizeOf(p) || "Size on request"}</p>
        </div>
        <button
          onClick={() => toggle(p.code)}
          aria-pressed={has(p.code)}
          aria-label={has(p.code) ? `Remove ${p.code} from sample tray` : `Add ${p.code} to sample tray`}
          className={`label grid h-8 w-8 shrink-0 place-items-center border transition-colors ${has(p.code) ? "border-char bg-char text-ivory" : "border-char/25 hover:border-char"}`}
        >
          {has(p.code) ? "✓" : "+"}
        </button>
      </div>
    </article>
  );
}

function ProductDrawer({ product: p, onClose, collectionName }: { product: Product | null; onClose: () => void; collectionName: string }) {
  const { has, toggle } = useSampleTray();
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  useScrollLock(p !== null);

  useEffect(() => {
    if (!p) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
    };
  }, [p, onClose]);

  return (
    <AnimatePresence>
      {p && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: DURATION.ui, ease: EASE_OUT }}>
          <button aria-label="Close" className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={p.code}
            className="absolute inset-y-0 right-0 grid w-full max-w-5xl grid-rows-[auto_1fr] overflow-y-auto bg-ivory md:grid-cols-2 md:grid-rows-1"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: DURATION.drawer, ease: EASE_DRAWER }}
          >
            <div
              className="relative aspect-square cursor-zoom-in overflow-hidden bg-bone md:aspect-auto"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onPointerLeave={() => setZoom(null)}
            >
              <Image src={p.image} alt={`${p.code} close-up`} fill sizes="50vw" className="object-cover" />
              <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{ opacity: zoom ? 1 : 0, backgroundImage: `url(${p.image})`, backgroundSize: "260%", backgroundPosition: zoom ? `${zoom.x}% ${zoom.y}%` : "center" }}
              />
              <span className="label absolute bottom-4 left-4 bg-ivory/90 px-2 py-1">Hover to inspect texture</span>
            </div>
            <div className="flex flex-col p-6 md:p-10">
              <div className="flex items-start justify-between">
                <p className="label text-ash">
                  {collectionName} · {p.series}
                </p>
                <button onClick={onClose} className="label link-u">
                  Close ×
                </button>
              </div>
              <h2 className="display mt-6 text-6xl">{p.code}</h2>
              {sizeOf(p) && <Dim className="mt-6">{sizeOf(p)}</Dim>}
              <dl className="mt-8 divide-y divide-char/10 border-y border-char/10 text-sm">
                {[
                  ["Material", p.material],
                  ["Style", p.style],
                  ["Colour family", p.colour],
                  ["Size", p.size ?? "On request"],
                  ...(p.thickness ? [["Thickness", p.thickness]] : []),
                  ["Finish & technical data", "On request — see catalogue or ask our team"],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-3">
                    <dt className="label pt-0.5 text-ash">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="label mt-8 text-ash">Suggested applications</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {p.applications.map((a) => (
                  <li key={a} className="border border-char/15 px-3 py-1 text-sm">
                    {a}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-3 pt-10">
                <button onClick={() => toggle(p.code)} className={`btn ${has(p.code) ? "btn-line" : "btn-solid"}`}>
                  <span>{has(p.code) ? "✓ In sample tray" : "Add to sample tray"}</span>
                </button>
                <Link href={`/contact?intent=quotation&finish=${encodeURIComponent(p.code)}`} className="btn btn-line">
                  <span>Enquire about {p.code}</span> <Arrow />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
