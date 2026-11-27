/**
 * Product + collection data.
 *
 * Verified facts come from IDEVA's own published collection posters and site:
 *  - AQUA (ID-AQUA001–016): natural-stone-look porcelain for pools and wet
 *    areas, low water absorption, 10×10 cm, mesh-mounted and loose options,
 *    glazed pool-edge tiles available.
 *  - AQUA Corolla (COR-) and Oceanic (OCE-) series listed as pool tiles.
 *  - ARCH: porcelain, from 30×60 cm, most popular 60×120 cm; R9/R10/R11
 *    slip options; landscape tiles 2 cm and 1.8 cm thick.
 *  - ARTE: decorative ceramic wall tiles in a range of sizes.
 *  - NATURE: "Authentic Natural Stone 100%", for hotels, resorts, pools.
 *  - Terrazzo: prefabricated terrazzo tile (MARBLEX × IDEVA).
 * Anything not verified is shown as "On request" — never invented.
 * Colour families are descriptive only, read from product imagery.
 */

/** Collection slug — editable in the admin, so any string. */
export type CollectionSlug = string;

export type Application =
  | "Swimming pools"
  | "Wet areas"
  | "Interior floors"
  | "Feature walls"
  | "Facades & cladding"
  | "Landscape & driveways"
  | "Hospitality";

export type ColourFamily =
  | "White"
  | "Grey"
  | "Charcoal"
  | "Beige"
  | "Brown"
  | "Terracotta"
  | "Yellow"
  | "Green"
  | "Turquoise"
  | "Blue"
  | "Violet";

export const colourHex: Record<ColourFamily, string> = {
  White: "#efece6",
  Grey: "#a3a19c",
  Charcoal: "#3b3c3d",
  Beige: "#cdb79a",
  Brown: "#6b4a37",
  Terracotta: "#b0532e",
  Yellow: "#e2b33c",
  Green: "#3f7a4b",
  Turquoise: "#3fb0b4",
  Blue: "#2c5aa6",
  Violet: "#4b3f93",
};

export type Product = {
  code: string;
  slug: string;
  collection: CollectionSlug;
  series: string;
  image: string;
  colour: ColourFamily;
  material: string;
  style: string;
  applications: Application[];
  /** Only verified dimensions. */
  size?: string;
  thickness?: string;
  /** Tile is a single swatch suitable as a repeating texture in the studio. */
  texture?: boolean;
};

export type Collection = {
  slug: CollectionSlug;
  name: string;
  short: string;
  kicker: string;
  intro: string;
  hero: string;
  gallery: { src: string; alt: string; caption: string }[];
  facts: { label: string; value: string }[];
  applications: Application[];
  catalogue?: string;
  placeholder?: boolean;
};

export const collections: Collection[] = [
  {
    slug: "aqua",
    name: "IDEVA AQUA",
    short: "Pool tiles & mosaics",
    kicker: "Water",
    intro:
      "Surfaces composed for water. Natural-stone-look porcelain for pools and wet areas, alongside the glazed Corolla and Oceanic pool series — chosen for how they read under moving light.",
    hero: "/img/photo/aqua-pool-top.jpg",
    gallery: [
      { src: "/img/photo/aqua-pool-top.jpg", alt: "Pool finished in pale IDEVA AQUA stone-look tiles", caption: "Installation example · ID-AQUA002" },
      { src: "/img/photo/aqua-pool-wide.jpg", alt: "Green pool with stepping-stone path", caption: "Installation example · IDEVA AQUA" },
      { src: "/img/photo/nature-greenstone-pool.jpg", alt: "Pool lined in green natural stone", caption: "Installation example · ID-NATIRE101" },
    ],
    facts: [
      { label: "Material", value: "Natural-stone-look porcelain (ID-AQUA series)" },
      { label: "Format", value: "10 × 10 cm (ID-AQUA series)" },
      { label: "Mounting", value: "Mesh-mounted and loose options" },
      { label: "Performance", value: "Low water absorption, durable" },
      { label: "Pool edge", value: "Glazed pool-edge tiles available" },
      { label: "Series", value: "ID-AQUA · Corolla · Oceanic" },
    ],
    applications: ["Swimming pools", "Wet areas", "Hospitality"],
    catalogue: "https://www.idevaliving.com/file/IDEVA_AQUA_STONE.pdf",
  },
  {
    slug: "arte",
    name: "IDEVA ARTE",
    short: "Decorative ceramic wall tiles",
    kicker: "Craft",
    intro:
      "Hand-finished character for walls that carry a room. Glazed ceramic in deep greens, clay and chalk tones, made in a range of sizes so a surface can be composed rather than simply covered.",
    hero: "/img/photo/arte-green-cafe.jpg",
    gallery: [
      { src: "/img/photo/arte-green-cafe.jpg", alt: "Café wall in deep green IDEVA ARTE glazed tiles", caption: "Installation example · ID-ARTE001" },
      { src: "/img/photo/arte-terracotta-cafe.jpg", alt: "Counter clad in terracotta-glazed IDEVA ARTE tiles", caption: "Installation example · ID-ARTE005" },
    ],
    facts: [
      { label: "Material", value: "Ceramic wall tile" },
      { label: "Formats", value: "Multiple sizes — see catalogue" },
      { label: "Series", value: "ARTE · ARTE Mosaic · Subway 4" },
    ],
    applications: ["Feature walls", "Hospitality", "Wet areas"],
    catalogue: "https://www.idevaliving.com/file/IDEVA_ARTE_CeramicWallTile_2026.pdf",
  },
  {
    slug: "arch",
    name: "IDEVA ARCH",
    short: "Large-format porcelain & landscape",
    kicker: "Structure",
    intro:
      "Porcelain sourced from producers worldwide, in formats from 30×60 up to the 60×120 cm slab most architects ask for — plus thick-gauge landscape tiles for driveways and gardens.",
    hero: "/img/photo/arch-lobby.jpg",
    gallery: [
      { src: "/img/photo/arch-lobby.jpg", alt: "Marble-look porcelain lobby floor", caption: "Installation example · ID-ARCH101" },
      { src: "/img/photo/arch-driveway.jpg", alt: "Driveway paved in grey landscape porcelain", caption: "Installation example · ID-ARCH112" },
    ],
    facts: [
      { label: "Material", value: "Porcelain" },
      { label: "Formats", value: "From 30 × 60 cm · popular 60 × 120 cm · 60 × 60 cm" },
      { label: "Slip options", value: "R9 / R10 / R11" },
      { label: "Landscape", value: "2 cm and 1.8 cm thick tiles" },
    ],
    applications: ["Interior floors", "Landscape & driveways", "Hospitality"],
  },
  {
    slug: "natural-stone",
    name: "IDEVA NATURE",
    short: "Natural stone",
    kicker: "Earth",
    intro:
      "Authentic natural stone — stacked ledgers, split-face walling, rubble patterns and the green stone our pool clients keep returning to. For hotels, resorts, pools and gardens.",
    hero: "/img/photo/nature-greenstone-pool.jpg",
    gallery: [
      { src: "/img/photo/nature-greenstone-pool.jpg", alt: "Pool in green natural stone", caption: "Installation example · ID-NATIRE101" },
      { src: "/img/photo/nature-stone-wall.jpg", alt: "Grey rubble stone wall", caption: "Installation example · ID-NATIRE514" },
      { src: "/img/photo/nature-facade.jpg", alt: "Residential boundary wall in stacked stone", caption: "Installation example · ID-NATIRE002" },
    ],
    facts: [
      { label: "Material", value: "100% authentic natural stone" },
      { label: "Typologies", value: "Hotels · resorts · pools · gardens" },
      { label: "Ranges", value: "Ledger stone · rubble · Green stone" },
    ],
    applications: ["Facades & cladding", "Swimming pools", "Landscape & driveways", "Hospitality"],
    catalogue: "https://www.idevaliving.com/file/IDEVA_NATURE_Catalog.pdf",
  },
  {
    slug: "terracotta",
    name: "TERRACOTTA",
    short: "Terracotta & antique tiles",
    kicker: "Clay",
    intro:
      "Fired clay for terraces, temples and heritage restoration. Warm, breathable, and the material behind several of our most significant conservation projects.",
    hero: "/img/photo/terracotta-patio.jpg",
    gallery: [
      { src: "/img/photo/terracotta-patio.jpg", alt: "Terrace paved in red terracotta tiles beside a pool", caption: "Catalogue image · IDEVA Terracotta" },
    ],
    facts: [
      { label: "Material", value: "Terracotta" },
      { label: "Also", value: "Antique & vintage-inspired tiles" },
      { label: "Specification", value: "Formats and finishes on request" },
    ],
    applications: ["Interior floors", "Landscape & driveways", "Hospitality"],
    catalogue: "https://www.idevaliving.com/file/terracotta.pdf",
  },
  {
    slug: "terrazzo",
    name: "IDEVA TERRAZZO",
    short: "Prefabricated terrazzo",
    kicker: "Aggregate",
    intro:
      "Prefabricated terrazzo tiles produced with MARBLEX — the polished, aggregate-rich floor of airports and atria, delivered as a precise modular tile.",
    hero: "/img/photo/terrazzo-slab.jpg",
    gallery: [
      { src: "/img/photo/terrazzo-slab.jpg", alt: "Close-up of a terrazzo tile", caption: "Catalogue image · IDEVA Terrazzo" },
      { src: "/img/photo/terrazzo-atrium.jpg", alt: "Atrium floor with terrazzo inlay pattern", caption: "Catalogue reference image" },
    ],
    facts: [
      { label: "Material", value: "Prefabricated terrazzo tile" },
      { label: "Partner", value: "MARBLEX × IDEVA" },
      { label: "Specification", value: "Formats and finishes on request" },
    ],
    applications: ["Interior floors", "Hospitality"],
    catalogue: "https://www.idevaliving.com/file/Ideva_Terrazzo.pdf",
  },
  {
    slug: "blezz",
    name: "BLEZZ",
    short: "Sister brand",
    kicker: "BLEZZ",
    intro:
      "BLEZZ is part of the IDEVA Living family of brands. Collection details are being prepared — ask our team for the current range and samples.",
    hero: "/img/photo/interior-bath.jpg",
    gallery: [],
    facts: [{ label: "Range", value: "Current range available on request" }],
    applications: ["Wet areas", "Interior floors"],
    placeholder: true,
  },
  {
    slug: "custom",
    name: "CUSTOM-MADE",
    short: "Made for one project",
    kicker: "Bespoke",
    intro:
      "When a project needs a colour, pattern or profile that does not exist yet. We develop custom tiles with architects — from a reference or a drawing to a sampled, approved surface.",
    hero: "/img/products/arch-103.jpg",
    gallery: [],
    facts: [
      { label: "Process", value: "Brief → reference → sample → approval → production" },
      { label: "Scope", value: "Colour, pattern, format and heritage reproduction" },
    ],
    applications: ["Feature walls", "Interior floors", "Swimming pools", "Hospitality"],
  },
];



/* ---------- products ---------- */

type Row = [code: string, file: string, colour: ColourFamily, extra?: Partial<Product>];

const make = (
  collection: CollectionSlug,
  base: Omit<Product, "code" | "slug" | "image" | "colour" | "collection">,
  rows: Row[],
): Product[] =>
  rows.map(([code, file, colour, extra]) => ({
    ...base,
    ...extra,
    code,
    slug: code.toLowerCase(),
    collection,
    image: file,
    colour,
  }));

const aquaStone = make(
  "aqua",
  {
    series: "AQUA Stone",
    material: "Porcelain",
    style: "Natural stone look",
    applications: ["Swimming pools", "Wet areas"],
    size: "10 × 10 cm",
    texture: true,
  },
  (
    [
      ["Grey"], ["White"], ["Grey"], ["White"], ["Green"], ["Grey"], ["Blue"], ["Grey"],
      ["White"], ["Grey"], ["Grey"], ["Grey"], ["White"], ["Grey"], ["Charcoal"], ["Green"],
    ] as [ColourFamily][]
  ).map(([c], i) => {
    const n = String(i + 1).padStart(3, "0");
    return [`ID-AQUA${n}`, `/img/products/aqua-${n}.jpg`, c] as Row;
  }),
);

const pool = (prefix: "cor" | "oce", series: string, list: [string, ColourFamily][]) =>
  make(
    "aqua",
    {
      series,
      material: "Glazed pool tile",
      style: "Crackle glaze",
      applications: ["Swimming pools", "Hospitality"],
      texture: true,
    },
    list.map(([n, c]) => [`${prefix.toUpperCase()}-${n}`, `/img/aqua/${prefix}-${n}.png`, c] as Row),
  );

const corolla = pool("cor", "Corolla", [
  ["01", "Turquoise"], ["02", "Turquoise"], ["03", "Turquoise"], ["04", "Blue"], ["05", "Blue"],
  ["06", "Turquoise"], ["07", "Green"], ["08", "Yellow"], ["09", "Yellow"], ["011", "Terracotta"],
  ["012", "Terracotta"], ["013", "Violet"], ["014", "Blue"], ["015", "Green"], ["016", "Green"],
  ["017", "Green"], ["018", "Green"], ["019", "White"], ["020", "White"],
]);

const oceanic = pool("oce", "Oceanic", [
  ["01", "Blue"], ["02", "Turquoise"], ["03", "Blue"], ["04", "Turquoise"], ["05", "Green"],
  ["06", "Grey"], ["07", "Turquoise"], ["08", "Green"], ["09", "Green"], ["010", "Green"],
  ["011", "Green"], ["012", "Green"], ["013", "Turquoise"], ["014", "Turquoise"], ["015", "Turquoise"],
  ["016", "Grey"], ["017", "Blue"], ["018", "Blue"], ["019", "Blue"], ["020", "Blue"],
]);

const arch = make(
  "arch",
  { series: "ARCH", material: "Porcelain", style: "Stone & marble look", applications: ["Interior floors", "Hospitality"] },
  [
    ["ID-ARCH001", "/img/products/arch-001.jpg", "White", { size: "120 × 60 cm", style: "Terrazzo look" }],
    ["ID-ARCH002", "/img/products/arch-002.jpg", "Grey", { size: "120 × 60 cm" }],
    ["ID-ARCH003", "/img/products/arch-003.jpg", "Beige", { size: "120 × 60 cm" }],
    ["ID-ARCH004", "/img/products/arch-004.jpg", "Blue", { size: "120 × 60 cm", style: "Onyx look" }],
    ["ID-ARCH005", "/img/products/arch-005.jpg", "Charcoal", { size: "120 × 60 cm" }],
    ["ID-ARCH006", "/img/products/arch-006.jpg", "Terracotta", { size: "120 × 60 cm" }],
    ["ID-ARCH101", "/img/products/arch-101.jpg", "White", { size: "60 × 60 cm" }],
    ["ID-ARCH102", "/img/products/arch-102.jpg", "Beige", { size: "60 × 60 cm" }],
    ["ID-ARCH103", "/img/products/arch-103.jpg", "Beige", { size: "60 × 60 cm", style: "Geometric pattern", applications: ["Interior floors", "Feature walls"] }],
    ["ID-ARCH104", "/img/products/arch-104.jpg", "Charcoal", { size: "60 × 60 cm" }],
    ...(
      [
        ["111", "Grey", "2 cm"], ["112", "Grey", "2 cm"], ["113", "Beige", "2 cm"], ["114", "Brown", "1.8 cm"],
        ["115", "Charcoal", "1.8 cm"], ["116", "Grey", "1.8 cm"], ["117", "Beige", "1.8 cm"],
      ] as [string, ColourFamily, string][]
    ).map(
      ([n, c, t]) =>
        [
          `ID-ARCH${n}`,
          `/img/products/arch-${n}.jpg`,
          c,
          { series: "ARCH Landscape", thickness: t, style: "Textured stone", applications: ["Landscape & driveways"] as Application[] },
        ] as Row,
    ),
  ],
);

const arte = make(
  "arte",
  { series: "ARTE", material: "Ceramic wall tile", style: "Handmade look", applications: ["Feature walls", "Hospitality"] },
  [
    ["ID-ARTE001", "/img/products/arte-001.jpg", "Green"],
    ["ID-ARTE002", "/img/products/arte-002.jpg", "White"],
    ["ID-ARTE003", "/img/products/arte-003.jpg", "Beige"],
    ["ID-ARTE004", "/img/products/arte-004.jpg", "Green"],
    ["ID-ARTE005", "/img/products/arte-005.jpg", "Terracotta"],
    ["ID-ARTE006", "/img/products/arte-006.jpg", "Grey"],
  ],
);

const natureRows: [string, ColourFamily, string][] = [
  ["001", "Brown", "Ledger stone"], ["002", "Grey", "Ledger stone"], ["003", "Charcoal", "Ledger stone"], ["004", "Beige", "Cut stone"],
  ["005", "Yellow", "Cut stone"], ["006", "White", "Split face"], ["007", "Grey", "Ledger stone"], ["008", "Charcoal", "Split face"],
  ["009", "Terracotta", "Cut stone"], ["010", "Blue", "Ledger stone"], ["011", "Charcoal", "Split face"], ["012", "Brown", "Ledger stone"],
  ["511", "Grey", "Rubble"], ["512", "Grey", "Rubble"], ["513", "Brown", "Rubble"], ["514", "Grey", "Rubble"],
];

const nature = make(
  "natural-stone",
  { series: "NATURE", material: "Natural stone", style: "Ledger stone", applications: ["Facades & cladding", "Landscape & driveways", "Hospitality"] },
  [
    ...natureRows.map(([n, c, s]) => [`ID-NATIRE${n}`, `/img/products/nature-${n}.jpg`, c, { style: s }] as Row),
    ...(["101", "102", "103"] as const).map(
      (n) =>
        [
          `ID-NATIRE${n}`,
          `/img/products/nature-${n}.jpg`,
          "Green",
          { series: "Green stone", style: "Honed stone", applications: ["Swimming pools", "Hospitality"] as Application[], texture: true },
        ] as Row,
    ),
  ],
);

/** Built-in defaults (used until content is imported into the admin). */
export const products: Product[] = [...aquaStone, ...corolla, ...oceanic, ...arch, ...arte, ...nature];

export const productsIn = (list: Product[], slug: CollectionSlug) => list.filter((p) => p.collection === slug);

export const APPLICATIONS: Application[] = [
  "Swimming pools", "Wet areas", "Interior floors", "Feature walls", "Facades & cladding", "Landscape & driveways", "Hospitality",
];

export function computeFacets(list: Product[], cols: Collection[]) {
  return {
    collection: cols.filter((c) => productsIn(list, c.slug).length > 0).map((c) => ({ value: c.slug, label: c.name })),
    application: [...new Set(list.flatMap((p) => p.applications))],
    material: [...new Set(list.map((p) => p.material).filter(Boolean))],
    colour: Object.keys(colourHex).filter((c) => list.some((p) => p.colour === c)) as ColourFamily[],
    size: [...new Set(list.map((p) => p.size || (p.thickness ? `${p.thickness} thick` : "")).filter(Boolean))],
    style: [...new Set(list.map((p) => p.style).filter(Boolean))],
  };
}

/** Material sets for the Tile Studio. */
export const studioSets = (products: Product[]) => ({
  poolTiles: products.filter((p) => p.texture),
  wallMaterials: products.filter(
    (p) => p.collection === "arte" || p.code === "ID-ARCH103" || ["001", "002", "003", "007", "010", "512"].some((n) => p.code === `ID-NATIRE${n}`),
  ),
  floorMaterials: products.filter((p) => p.collection === "arch" && !p.code.endsWith("103")).slice(0, 12),
});
