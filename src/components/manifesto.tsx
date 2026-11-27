"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

/** Scroll-linked text: each word brightens as the paragraph moves through the viewport. */
export function Manifesto({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className="display text-[clamp(2rem,4.6vw,4.4rem)] leading-[1.05]">
      {words.map((w, i) => (
        <Word key={i} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

function Word({ children, p, range }: { children: string; p: MotionValue<number>; range: [number, number] }) {
  const o = useTransform(p, range, [0.16, 1]);
  const italic = children.startsWith("_");
  return (
    <motion.span style={{ opacity: o }} className={`mr-[0.25em] inline-block ${italic ? "italic text-terracotta" : ""}`}>
      {italic ? children.slice(1) : children}
    </motion.span>
  );
}
