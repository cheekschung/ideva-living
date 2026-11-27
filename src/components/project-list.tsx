"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Project } from "@/lib/content";

/** Filterable project gallery. Visuals are passed in pre-rendered from the server. */
export function ProjectList({ projects, visuals }: { projects: Project[]; visuals: Record<string, React.ReactNode> }) {
  const sectors = ["All", ...new Set(projects.map((p) => p.sector))];
  const [f, setF] = useState("All");
  const shown = f === "All" ? projects : projects.filter((p) => p.sector === f);

  return (
    <>
      <div className="mb-12 flex flex-wrap gap-2" role="group" aria-label="Filter projects by sector">
        {sectors.map((s) => (
          <button
            key={s}
            onClick={() => setF(s)}
            aria-pressed={f === s}
            className={`label border px-3 py-2 transition-colors ${f === s ? "border-char bg-char text-ivory" : "border-char/20 hover:border-char"}`}
          >
            {s}
          </button>
        ))}
      </div>
      <motion.ul layout className="grid gap-x-6 gap-y-16 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.li
              layout
              key={p.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className={i % 2 ? "md:mt-28" : ""}
            >
              <Link href={`/projects/${p.slug}`} className="group block">
                <div className="transition-transform duration-700 group-hover:-translate-y-1">{visuals[p.slug]}</div>
                <div className="mt-5 grid grid-cols-[1fr_auto] gap-4 border-t border-char/15 pt-4">
                  <div>
                    <h2 className="display text-4xl">{p.name}</h2>
                    <p className="mt-1 text-graphite">{p.scope}</p>
                  </div>
                  <div className="label text-right text-ash">
                    <p>{p.sector}</p>
                    <p>{p.location}</p>
                  </div>
                </div>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}
