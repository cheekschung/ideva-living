import type { Metadata } from "next";
import { TileStudio } from "@/components/tile-studio";
import { studioSets } from "@/lib/catalog";
import { getContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Tile Studio — Visualise Pool & Wall Finishes",
  description: "Try IDEVA pool tiles on a live 3D pool, blend your own mosaic, change grout and light, or compose a room with decorative wall and porcelain floor tiles.",
  alternates: { canonical: "/studio" },
};

export default async function StudioPage() {
  const { products } = await getContent();
  return (
    <div className="bg-ink pt-16 text-ivory md:pt-20">
      <h1 className="sr-only">IDEVA Tile Studio</h1>
      <TileStudio {...studioSets(products)} />
    </div>
  );
}
