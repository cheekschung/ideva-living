/**
 * Company facts used across the site.
 *
 * SOURCE NOTES — every value here is taken from either the client brief or
 * material IDEVA Living already publishes (www.idevaliving.com and its
 * catalogue PDFs). Do not add certifications, awards, prices or testimonials
 * unless they have been verified by IDEVA Living.
 */
export const site = {
  name: "IDEVA Living",
  legalName: "IDEVA Living Co., Ltd.",
  tagline: "Beyond the Surface.",
  description:
    "IDEVA Living is a Thai architectural surface studio: swimming pool tiles and mosaics, decorative and antique-inspired tiles, terracotta, natural stone and custom-made tiles — with consultation and installation. Built on more than 20 years of tile expertise through The Three Touch, established 2003.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.idevaliving.com",
  heritage: {
    parent: "The Three Touch",
    founded: 2003,
  },
  brands: ["IDEVA", "BLEZZ"],
  contact: {
    // Published on idevaliving.com and on the IDEVA catalogues.
    phones: [
      { label: "094 195 5226", href: "tel:+66941955226" },
      { label: "096 415 2664", href: "tel:+66964152664" },
    ],
    email: "idevaliving@gmail.com",
    line: { label: "LINE Official Account", href: "https://line.me/R/ti/p/%40396qftoa" },
    hours: "Mon–Sat, 9:00–17:00",
    address: {
      en: "66 Soi Borommaratchachonnani 55, Borommaratchachonnani Rd, Taling Chan, Bangkok 10170, Thailand",
      th: "66 ซอยบรมราชชนนี 55 ถนนบรมราชชนนี แขวงตลิ่งชัน เขตตลิ่งชัน กรุงเทพฯ 10170",
    },
    map: "https://maps.app.goo.gl/sxG5CEp9ysYNnWyU6",
  },
  social: [
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61578398474324" },
    { label: "Instagram", href: "https://www.instagram.com/ideva_living/" },
    { label: "TikTok", href: "https://www.tiktok.com/@ideva_living" },
  ],
} as const;

export const nav = [
  { label: "Collections", href: "/collections" },
  { label: "Applications", href: "/applications" },
  { label: "Tile Studio", href: "/studio" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
] as const;

export const catalogues = [
  { title: "IDEVA General Catalogue", file: "https://www.idevaliving.com/file/01_cate.pdf", cover: null },
  { title: "IDEVA AQUA — Stone", file: "https://www.idevaliving.com/file/IDEVA_AQUA_STONE.pdf", cover: "/img/catalog/IDEVA_AQUA_STONE.jpg" },
  { title: "IDEVA AQUA — Oceanic Quartz", file: "https://www.idevaliving.com/file/IDEVA_AQUA_Oceanic_Quartz_Tiles.pdf", cover: "/img/catalog/IDEVA_AQUA_Oceanic_Quartz_Tiles.jpg" },
  { title: "IDEVA ARTE — Ceramic Wall Tile 2026", file: "https://www.idevaliving.com/file/IDEVA_ARTE_CeramicWallTile_2026.pdf", cover: "/img/catalog/IDEVA_ARTE_CeramicWallTile_2026.jpg" },
  { title: "IDEVA ARTE — Mosaic Series", file: "https://www.idevaliving.com/file/IDeva_Arte_Mosaic_Series.pdf", cover: "/img/catalog/IDeva_Arte_Mosaic_Series.jpg" },
  { title: "IDEVA NATURE", file: "https://www.idevaliving.com/file/IDEVA_NATURE_Catalog.pdf", cover: "/img/catalog/IDEVA_NATURE_Catalog.jpg" },
  { title: "IDEVA Subway 4 Series", file: "https://www.idevaliving.com/file/IDEVA_Subway4series.pdf", cover: "/img/catalog/IDEVA_Subway4series.jpg" },
  { title: "IDEVA Terracotta", file: "https://www.idevaliving.com/file/terracotta.pdf", cover: "/img/catalog/terracotta.jpeg" },
  { title: "IDEVA Terrazzo", file: "https://www.idevaliving.com/file/Ideva_Terrazzo.pdf", cover: "/img/catalog/Ideva_Terrazzo.jpg" },
] as const;
