"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in step. */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<LenisRef>(null);

  useEffect(() => {
    const raf = (time: number) => ref.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(raf);
  }, []);

  useLenis(ScrollTrigger.update);

  return (
    <ReactLenis
      root
      ref={ref}
      options={{ autoRaf: false, anchors: true, allowNestedScroll: true, stopInertiaOnNavigate: true }}
    >
      {children}
    </ReactLenis>
  );
}

/** Pause smooth scrolling while an overlay is open. */
export function useScrollLock(locked: boolean) {
  const lenis = useLenis();
  useEffect(() => {
    if (!locked || !lenis) return;
    lenis.stop();
    return () => lenis.start();
  }, [locked, lenis]);
}
