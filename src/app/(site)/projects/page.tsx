import type { Metadata } from "next";
import { ProjectList } from "@/components/project-list";
import { ProjectVisual } from "@/components/project-visual";
import {Marker } from "@/components/ui";
import { CtaBand } from "@/components/cta-band";
import { getContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Projects — Hospitality, Heritage, Religious & Commercial",
  description: "Selected IDEVA Living projects: Hyatt Regency Hua Hin, Chulalongkorn Hospital, Sanam Chan Palace, Wat Molilokayaram and Esso Ban Bueng.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const { projects } = await getContent();
  const visuals = Object.fromEntries(projects.map((p) => [p.slug, <ProjectVisual key={p.slug} variant={p.visual} cover={p.cover} className="aspect-[4/5]" />]));
  return (
    <>
      <section className="wrap pb-16 pt-32 md:pt-40">
        <Marker>Projects</Marker>
        <h1 className="display mt-8 max-w-5xl text-[clamp(3rem,8vw,7.5rem)]">
          Surfaces that carry <em>history.</em>
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-graphite">
          From a royal palace to a coastal resort pool — work where material accuracy mattered. Full project photography
          and specifications are being prepared.
        </p>
      </section>
      <section className="wrap pb-28">
        <ProjectList projects={projects} visuals={visuals} />
      </section>
      <CtaBand title="Planning a project like these?" />
    </>
  );
}
