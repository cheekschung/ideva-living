"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Dim, Marker } from "./ui";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type RailItem = { code: string; image: string; series: string; dim: string };

/**
 * § 03 — tiles travel past like a coverflow while the section is pinned (desktop),
 * each one turning in 3D as it crosses the frame. Touch screens keep native swipe.
 */
export function MaterialRail({ items }: { items: RailItem[] }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const slide = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        gsap.utils.toArray<HTMLElement>("[data-turn]", el).forEach((card) => {
          gsap
            .timeline({
              scrollTrigger: { trigger: card, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
            })
            .fromTo(
              card,
              { rotateY: -34, z: -160, filter: "brightness(0.72)" },
              { rotateY: 0, z: 0, filter: "brightness(1)", ease: "power1.out" },
            )
            .to(card, { rotateY: 34, z: -160, filter: "brightness(0.72)", ease: "power1.in" });
        });

        gsap.to("[data-rail-progress]", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: section.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });

      // pointer tilt + moving glare on each tile (mouse only)
      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const off: (() => void)[] = [];
        gsap.utils.toArray<HTMLElement>("[data-face]", section.current).forEach((face) => {
          const rx = gsap.quickTo(face, "rotateX", { duration: 0.6, ease: "power3.out" });
          const ry = gsap.quickTo(face, "rotateY", { duration: 0.6, ease: "power3.out" });
          const move = (e: PointerEvent) => {
            const r = face.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            rx((0.5 - py) * 14);
            ry((px - 0.5) * 14);
            face.style.setProperty("--gx", `${px * 100}%`);
            face.style.setProperty("--gy", `${py * 100}%`);
          };
          const leave = () => {
            rx(0);
            ry(0);
          };
          face.addEventListener("pointermove", move);
          face.addEventListener("pointerleave", leave);
          off.push(() => {
            face.removeEventListener("pointermove", move);
            face.removeEventListener("pointerleave", leave);
          });
        });
        return () => off.forEach((f) => f());
      });
    },
    { scope: section },
  );

  return (
    <section ref={section} className="overflow-hidden bg-bone py-24 md:py-28 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center">
      <div className="wrap grid w-full gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Marker n="03">Make the material the hero</Marker>
          <h2 data-split className="display mt-6 text-5xl md:text-7xl">
            Read a surface <em>up close.</em>
          </h2>
        </div>
        <p className="max-w-md self-end text-graphite lg:col-span-4 lg:col-start-9">
          Every swatch here is an actual IDEVA product, shown with its catalogue code. Add any of them to your sample tray
          — we will send the physical tiles.
        </p>
      </div>

      <ul
        ref={track}
        className="no-scrollbar mt-12 flex snap-x gap-5 overflow-x-auto px-[var(--gutter)] pb-4 lg:gap-10 motion-safe:lg:w-max motion-safe:lg:snap-none motion-safe:lg:overflow-visible motion-safe:lg:pr-[30vw]"
      >
        {items.map((p) => (
          <li key={p.code} className="w-[62vw] shrink-0 snap-start [perspective:1100px] sm:w-[34vw] lg:w-[19vw]">
            <figure data-turn className="group [transform-style:preserve-3d]">
              <div
                data-face
                className="tile-face relative aspect-[3/4] overflow-hidden bg-stone shadow-[0_30px_60px_-30px_rgba(26,25,23,0.55)] [transform-style:preserve-3d]"
              >
                <Image
                  src={p.image}
                  alt={`${p.code} — ${p.series}`}
                  fill
                  sizes="(min-width:1024px) 19vw, 60vw"
                  className="scale-[1.04] object-cover transition-transform duration-[1.6s] ease-[var(--ease-arch)] group-hover:scale-[1.14]"
                />
              </div>
              <Dim className="mt-3">{p.dim}</Dim>
              <figcaption className="mt-2 flex items-baseline justify-between">
                <span className="display text-2xl">{p.code}</span>
                <span className="label text-ash">{p.series}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <div className="wrap mt-8 hidden w-full items-center gap-4 lg:flex" aria-hidden>
        <span className="label text-ash">Scroll</span>
        <span className="relative h-px flex-1 bg-char/15">
          <span data-rail-progress className="absolute inset-0 origin-left scale-x-0 bg-char" />
        </span>
        <span className="label text-ash">{items.length} surfaces</span>
      </div>
    </section>
  );
}
