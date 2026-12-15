"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/** Site-wide: hairline reading-progress bar and magnetic .btn pull. Skipped under reduced motion. */
export function ScrollFx() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(bar.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
        });
      });

      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const off: (() => void)[] = [];
        gsap.utils.toArray<HTMLElement>(".btn").forEach((btn) => {
          const x = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3.out" });
          const y = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3.out" });
          const move = (e: PointerEvent) => {
            const r = btn.getBoundingClientRect();
            x((e.clientX - (r.left + r.width / 2)) * 0.25);
            y((e.clientY - (r.top + r.height / 2)) * 0.35);
          };
          const leave = () => {
            gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.45)" });
          };
          btn.addEventListener("pointermove", move);
          btn.addEventListener("pointerleave", leave);
          off.push(() => {
            btn.removeEventListener("pointermove", move);
            btn.removeEventListener("pointerleave", leave);
          });
        });
        return () => off.forEach((f) => f());
      });

      // pins and splits change page height; re-measure once fonts have settled
      document.fonts?.ready.then(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-terracotta" />
    </div>
  );
}

/**
 * Page-level scroll reveals, opted into with data attributes so the page stays server-rendered:
 *  - [data-split]   headings rise line by line out of a mask
 *  - [data-clip]    images wipe open (with [data-clip-inner] settling from a zoom)
 *  - [data-line]    hairlines draw from the left
 * Render it as the last child of a page, so it runs only after that page has hydrated
 * (SplitText rewrites heading markup; doing that earlier breaks hydration).
 */
export function PageFx() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            }),
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
        const inner = el.querySelector<HTMLElement>("[data-clip-inner]");
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" });
        if (inner) tl.fromTo(inner, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0.1);
      });

      gsap.utils.toArray<HTMLElement>("[data-line]").forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } },
        );
      });
    });
    document.fonts?.ready.then(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
  });
  return null;
}
