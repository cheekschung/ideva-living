import type { CollectionSlug } from "./catalog";

/**
 * PROJECTS — names and material scope come from the client brief.
 * Locations are the public locations of the named buildings.
 * Photography, year, quantities and detailed specifications are NOT yet
 * supplied: they render as clearly-labelled placeholders ("To be confirmed").
 */
export type Project = {
  slug: string;
  name: string;
  location: string;
  sector: "Hospitality" | "Healthcare" | "Heritage" | "Religious" | "Commercial";
  scope: string;
  material: string;
  collection: CollectionSlug;
  visual: "pool" | "cement3d" | "granito" | "terracotta" | "encaustic";
  summary: string;
  /** Optional photography — when empty, a labelled material placeholder is shown. */
  cover?: string;
  gallery?: { src: string; alt: string; caption: string }[];
  year?: string;
  area?: string;
  productCodes?: string;
};

export const projects: Project[] = [
  {
    slug: "hyatt-regency-hua-hin",
    name: "Hyatt Regency Hua Hin",
    location: "Hua Hin, Prachuap Khiri Khan",
    sector: "Hospitality",
    scope: "Swimming pool tiles",
    material: "Pool tiles",
    collection: "aqua",
    visual: "pool",
    summary:
      "Swimming pool tiling for a resort on the Hua Hin coast — a surface that has to look effortless in full sun and perform under constant use.",
  },
  {
    slug: "chulalongkorn-hospital",
    name: "Chulalongkorn Hospital",
    location: "Bangkok",
    sector: "Healthcare",
    scope: "Heritage-inspired 3D cement tiles",
    material: "3D cement tiles",
    collection: "custom",
    visual: "cement3d",
    summary:
      "Heritage-inspired three-dimensional cement tiles, bringing a historic pattern language into a working institution.",
  },
  {
    slug: "sanam-chan-palace",
    name: "Sanam Chan Palace",
    location: "Nakhon Pathom",
    sector: "Heritage",
    scope: "Antique granito tiles",
    material: "Antique granito tiles",
    collection: "custom",
    visual: "granito",
    summary: "Antique granito tiles for one of Thailand's significant royal heritage sites.",
  },
  {
    slug: "wat-molilokayaram",
    name: "Wat Molilokayaram",
    location: "Bangkok",
    sector: "Religious",
    scope: "Terracotta tiles",
    material: "Terracotta tiles",
    collection: "terracotta",
    visual: "terracotta",
    summary: "Terracotta tiles for a historic Bangkok temple, where material continuity matters as much as durability.",
  },
  {
    slug: "esso-ban-bueng",
    name: "Esso Ban Bueng",
    location: "Ban Bueng, Chonburi",
    sector: "Commercial",
    scope: "Antique decorative tiles",
    material: "Antique decorative tiles",
    collection: "custom",
    visual: "encaustic",
    summary: "Antique decorative tiles giving a roadside commercial building a crafted, distinctive presence.",
  },
];


/* ---------- applications / solutions ---------- */

export type Solution = {
  slug: string;
  title: string;
  kicker: string;
  lede: string;
  hero: string;
  body: string[];
  points: { title: string; text: string }[];
  collections: CollectionSlug[];
  projects: string[];
};

export const solutions: Solution[] = [
  {
    slug: "swimming-pools",
    title: "Swimming Pool Solutions",
    kicker: "Water",
    lede: "From the first colour conversation to the last grout line — pool surfaces specified, supplied and installed.",
    hero: "/img/photo/aqua-pool-wide.jpg",
    body: [
      "Water changes everything about how a tile reads. A pale stone-look porcelain turns the pool a soft, glassy aqua; a crackle-glazed teal deepens it into lagoon green. We help you choose by showing how a surface behaves under water, not only how it looks on a sample board.",
      "Our pool range spans natural-stone-look porcelain (10 × 10 cm, mesh-mounted or loose), crackle-glazed Corolla and Oceanic tiles, glazed pool-edge pieces and genuine green stone.",
    ],
    points: [
      { title: "Colour under water", text: "Preview finishes in the Tile Studio, then confirm with physical samples in daylight." },
      { title: "Edge & surround", text: "Coordinate pool-edge tiles, coping and deck surfaces as one composition." },
      { title: "Supply & installation", text: "Material supply with professional installation by our team." },
    ],
    collections: ["aqua", "natural-stone"],
    projects: ["hyatt-regency-hua-hin"],
  },
  {
    slug: "decorative-tiles",
    title: "Decorative & Antique Tiles",
    kicker: "Craft",
    lede: "Walls with presence. Glazed ceramics, patterned porcelain and antique-inspired tiles for hospitality, retail and homes.",
    hero: "/img/photo/arte-green-cafe.jpg",
    body: [
      "Decorative tile is where architecture gets its voice. IDEVA ARTE's handmade-look glazes, geometric porcelain and antique-inspired patterns let a single wall define a whole interior.",
      "For heritage projects we work from historic references to reproduce patterns and tones faithfully.",
    ],
    points: [
      { title: "Feature walls", text: "Glazed ceramic in deep greens, clay and chalk tones." },
      { title: "Antique & vintage", text: "Pattern tiles and granito with a heritage character." },
      { title: "Heritage reproduction", text: "Custom-made tiles developed from historic references." },
    ],
    collections: ["arte", "arch", "custom"],
    projects: ["chulalongkorn-hospital", "esso-ban-bueng", "sanam-chan-palace"],
  },
  {
    slug: "terracotta-natural",
    title: "Terracotta & Natural Materials",
    kicker: "Earth",
    lede: "Fired clay, natural stone and terrazzo — materials that age with a building rather than against it.",
    hero: "/img/photo/terracotta-patio.jpg",
    body: [
      "Natural materials carry time well. Terracotta for terraces and temples, authentic natural stone for walls and pools, and prefabricated terrazzo for floors that need to be both precise and warm.",
    ],
    points: [
      { title: "Terracotta", text: "For terraces, heritage and religious buildings." },
      { title: "Natural stone", text: "Ledger, split-face, rubble and green stone." },
      { title: "Terrazzo", text: "Prefabricated terrazzo tiles, MARBLEX × IDEVA." },
    ],
    collections: ["terracotta", "natural-stone", "terrazzo"],
    projects: ["wat-molilokayaram"],
  },
  {
    slug: "custom-made",
    title: "Custom-Made Solutions",
    kicker: "Bespoke",
    lede: "When the surface you have drawn doesn't exist yet, we make it.",
    hero: "/img/products/arch-103.jpg",
    body: [
      "Custom work starts with your drawing, a reference or a fragment of an existing building. We translate it into a tile specification, produce samples for approval, and manage production and installation.",
    ],
    points: [
      { title: "01 · Brief", text: "Drawings, references, quantities and programme." },
      { title: "02 · Sample", text: "Colour, pattern and format sampled for approval." },
      { title: "03 · Produce & install", text: "Production, delivery and professional installation." },
    ],
    collections: ["custom", "arte", "terracotta"],
    projects: ["chulalongkorn-hospital", "sanam-chan-palace", "esso-ban-bueng"],
  },
];

export const solutionBySlug = (s: string) => solutions.find((x) => x.slug === s);

/* ---------- journal ---------- */

export type Article = {
  slug: string;
  title: string;
  dek: string;
  category: string;
  image: string;
  readTime: string;
  body: { h?: string; p: string }[];
};

/** General editorial content — review with the IDEVA team before launch. */
export const articles: Article[] = [
  {
    slug: "reading-slip-ratings",
    title: "Reading slip ratings: R9, R10 and R11 in practice",
    dek: "What the R-values on a porcelain specification sheet mean — and where each belongs.",
    category: "Specification",
    image: "/img/products/arch-112.jpg",
    readTime: "4 min",
    body: [
      { p: "Slip resistance is one of the first lines architects check on a tile specification. The R-scale (R9 to R13) comes from the German DIN 51130 ramp test, in which a tester in safety shoes walks an oiled tile on an increasingly steep ramp. The steeper the angle before slipping, the higher the rating." },
      { h: "R9", p: "The baseline for dry interior floors — living spaces, offices and lobbies where water is not expected underfoot." },
      { h: "R10", p: "A step up for areas that may occasionally get wet: kitchens, bathrooms and covered entrances." },
      { h: "R11", p: "Typical for external paving, ramps, pool surrounds that see shoes, and commercial kitchens." },
      { h: "Barefoot areas", p: "Pool decks and showers walked barefoot are usually assessed with a separate barefoot test (DIN 51097, classes A/B/C). Ask for both values when specifying pool surrounds." },
      { p: "IDEVA ARCH porcelain is available in R9, R10 and R11 options. Tell us where the floor will be used and we will match the rating to the space." },
    ],
  },
  {
    slug: "mesh-mounted-or-loose",
    title: "Mesh-mounted or loose: choosing a pool tile format",
    dek: "Two ways to lay the same 10 × 10 cm tile, and why the choice matters on site.",
    category: "Pools",
    image: "/img/aqua/oce-015.png",
    readTime: "3 min",
    body: [
      { p: "Small-format pool tiles are supplied either mounted on a mesh backing in sheets, or loose as individual pieces. The finished surface can look identical — the difference is in how it is installed." },
      { h: "Mesh-mounted", p: "Sheets cover area quickly and keep joints consistent, which suits large flat runs: pool floors and long straight walls." },
      { h: "Loose", p: "Individual tiles give the installer more control around curves, steps, benches and detailing, and make it easier to compose custom blends." },
      { p: "Many pools use both. IDEVA AQUA stone-look porcelain is available in mesh-mounted and loose options." },
    ],
  },
  {
    slug: "terracotta-today",
    title: "Why terracotta still belongs in contemporary architecture",
    dek: "Fired clay is one of the oldest building materials. It is also one of the most current.",
    category: "Materials",
    image: "/img/photo/arte-terracotta-cafe.jpg",
    readTime: "3 min",
    body: [
      { p: "Terracotta has been on Thai temple floors and terraces for centuries, and it keeps returning to contemporary work for good reason: its colour comes from the clay itself, so it wears rather than fades." },
      { h: "Warmth with restraint", p: "In a palette of concrete, stone and glass, terracotta adds warmth without adding pattern." },
      { h: "Heritage continuity", p: "In restoration, matching the tone and texture of original clay tiles is often what makes a repair invisible." },
    ],
  },
];

