import { APPLICATIONS, colourHex } from "@/lib/catalog";
import type { Kind } from "@/lib/defaults";

/** Form definitions for the admin editors. */

export type Field =
  | { key: string; label: string; type: "text" | "textarea" | "image" | "number"; help?: string; required?: boolean; rows?: number }
  | { key: string; label: string; type: "select"; options: string[] | "collections"; help?: string; required?: boolean }
  | { key: string; label: string; type: "multi"; options: string[]; help?: string }
  | { key: string; label: string; type: "bool"; help?: string }
  | { key: string; label: string; type: "list"; of: Field[]; help?: string; addLabel?: string };

export type Section = {
  kind: Kind;
  label: string;
  singular: string;
  /** field used as the row title */
  titleKey: string;
  /** field whose value seeds the URL slug for new rows */
  slugFrom: string;
  imageKey?: string;
  subtitle?: (d: Record<string, unknown>) => string;
  slugEditable: boolean;
  publicPath?: (slug: string) => string;
  fields: Field[];
};

const imageList = (label: string): Field => ({
  key: "gallery",
  label,
  type: "list",
  addLabel: "Add image",
  of: [
    { key: "src", label: "Image", type: "image" },
    { key: "caption", label: "Caption", type: "text" },
    { key: "alt", label: "Alt text (describe the image)", type: "text" },
  ],
});

const links = (key: string, label: string, add: string): Field => ({
  key,
  label,
  type: "list",
  addLabel: add,
  of: [
    { key: "label", label: "Label", type: "text" },
    { key: "href", label: "Link", type: "text", help: "tel:+66…, https://…" },
  ],
});

export const sections: Section[] = [
  {
    kind: "product",
    label: "Products",
    singular: "product",
    titleKey: "code",
    slugFrom: "code",
    imageKey: "image",
    subtitle: (d) => [d.series, d.size || d.thickness, d.colour].filter(Boolean).join(" · "),
    slugEditable: false,
    publicPath: () => "/collections",
    fields: [
      { key: "code", label: "Product code", type: "text", required: true, help: "e.g. ID-AQUA017" },
      { key: "collection", label: "Collection", type: "select", options: "collections", required: true },
      { key: "series", label: "Series", type: "text", help: "e.g. AQUA Stone, Corolla, ARCH Landscape" },
      { key: "image", label: "Product image", type: "image", help: "Square photo of the tile works best." },
      { key: "colour", label: "Colour family (for filters)", type: "select", options: Object.keys(colourHex) },
      { key: "material", label: "Material", type: "text", help: "e.g. Porcelain, Glazed pool tile, Natural stone" },
      { key: "style", label: "Style", type: "text", help: "e.g. Natural stone look, Crackle glaze" },
      { key: "applications", label: "Applications", type: "multi", options: APPLICATIONS },
      { key: "size", label: "Size", type: "text", help: "Only verified sizes, e.g. 60 × 120 cm. Leave empty to show “On request”." },
      { key: "thickness", label: "Thickness", type: "text", help: "e.g. 2 cm" },
      { key: "texture", label: "Show in Tile Studio pool", type: "bool", help: "Use for small pool tiles that repeat well." },
    ],
  },
  {
    kind: "collection",
    label: "Collections",
    singular: "collection",
    titleKey: "name",
    slugFrom: "name",
    imageKey: "hero",
    subtitle: (d) => String(d.short ?? ""),
    slugEditable: true,
    publicPath: (s) => `/collections/${s}`,
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "short", label: "Short description", type: "text" },
      { key: "kicker", label: "One-word theme", type: "text", help: "e.g. Water, Craft, Earth" },
      { key: "intro", label: "Introduction", type: "textarea", rows: 4 },
      { key: "hero", label: "Main image", type: "image" },
      {
        key: "facts",
        label: "Specification facts",
        type: "list",
        addLabel: "Add fact",
        of: [
          { key: "label", label: "Label", type: "text" },
          { key: "value", label: "Value", type: "text" },
        ],
      },
      { key: "applications", label: "Applications", type: "multi", options: APPLICATIONS },
      { key: "catalogue", label: "Catalogue PDF link", type: "text" },
      imageList("Gallery"),
    ],
  },
  {
    kind: "project",
    label: "Projects",
    singular: "project",
    titleKey: "name",
    slugFrom: "name",
    imageKey: "cover",
    subtitle: (d) => [d.scope, d.location].filter(Boolean).join(" · "),
    slugEditable: true,
    publicPath: (s) => `/projects/${s}`,
    fields: [
      { key: "name", label: "Project name", type: "text", required: true },
      { key: "location", label: "Location", type: "text" },
      { key: "sector", label: "Sector", type: "select", options: ["Hospitality", "Healthcare", "Heritage", "Religious", "Commercial", "Residential"] },
      { key: "scope", label: "Scope of work", type: "text", help: "e.g. Swimming pool tiles" },
      { key: "material", label: "Material", type: "text" },
      { key: "collection", label: "Related collection", type: "select", options: "collections" },
      { key: "summary", label: "Summary", type: "textarea", rows: 4 },
      { key: "cover", label: "Cover photo", type: "image", help: "Replaces the placeholder artwork." },
      imageList("Project photos"),
      { key: "year", label: "Year", type: "text" },
      { key: "area", label: "Area / quantities", type: "text" },
      { key: "productCodes", label: "Products & codes", type: "text" },
      { key: "visual", label: "Placeholder pattern (used when no photo)", type: "select", options: ["pool", "cement3d", "granito", "terracotta", "encaustic"] },
    ],
  },
  {
    kind: "article",
    label: "Journal",
    singular: "article",
    titleKey: "title",
    slugFrom: "title",
    imageKey: "image",
    subtitle: (d) => [d.category, d.readTime].filter(Boolean).join(" · "),
    slugEditable: true,
    publicPath: (s) => `/journal/${s}`,
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "category", label: "Category", type: "text" },
      { key: "dek", label: "Standfirst", type: "textarea", rows: 2 },
      { key: "image", label: "Header image", type: "image" },
      { key: "readTime", label: "Read time", type: "text", help: "e.g. 4 min" },
      { key: "body", label: "Article text", type: "textarea", rows: 16, help: "Leave a blank line between paragraphs. Start a line with “## ” for a heading." },
    ],
  },
  {
    kind: "settings",
    label: "Contact & settings",
    singular: "settings",
    titleKey: "email",
    slugFrom: "email",
    slugEditable: false,
    fields: [
      { key: "heroLede", label: "Homepage intro text", type: "textarea", rows: 3 },
      links("phones", "Phone numbers", "Add phone"),
      { key: "email", label: "Email", type: "text" },
      { key: "lineUrl", label: "LINE Official Account link", type: "text" },
      { key: "hours", label: "Opening hours", type: "text" },
      { key: "addressEn", label: "Address (English)", type: "textarea", rows: 2 },
      { key: "addressTh", label: "Address (Thai)", type: "textarea", rows: 2 },
      { key: "mapUrl", label: "Google Maps link", type: "text" },
      links("social", "Social media", "Add link"),
    ],
  },
];

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
