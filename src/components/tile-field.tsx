"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type FieldTile = { src: string; collection: string };

/** How each collection's glaze catches light. */
const FINISH: Record<string, { roughness: number; clearcoat: number }> = {
  aqua: { roughness: 0.28, clearcoat: 0.6 },
  arte: { roughness: 0.12, clearcoat: 1 },
  arch: { roughness: 0.45, clearcoat: 0.15 },
  "natural-stone": { roughness: 0.82, clearcoat: 0 },
  terracotta: { roughness: 0.9, clearcoat: 0 },
  terrazzo: { roughness: 0.35, clearcoat: 0.4 },
};

type Tile = {
  mesh: number;
  slot: number;
  x: number;
  y: number;
  phase: number;
  introDelay: number;
  introZ: number;
  introRot: number;
  peelDelay: number;
  lift: number;
  tiltX: number;
  tiltY: number;
  flip: number;
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);
const easeInOut = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/** Square-crop a catalogue swatch (they carry white edges and shadows) into a texture. */
function loadTexture(src: string, renderer: THREE.WebGLRenderer) {
  return new Promise<THREE.Texture | null>((resolve) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const s = Math.min(img.width, img.height) * 0.82;
      c.getContext("2d")!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      resolve(t);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * A wall of real IDEVA tiles in WebGL. Tiles rise out of the dark on load,
 * lift towards the cursor, ripple on click and peel off the wall as the hero scrolls away.
 */
export default function TileField({ tiles, className = "" }: { tiles: FieldTile[]; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || tiles.length === 0) return;
    const section = host.closest("section") ?? host;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const narrow = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // no WebGL: the hero still has its photograph and copy
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.5 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const canvas = renderer.domElement;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x100f0e, 17, 34);
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 20);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.55;

    const key = new THREE.DirectionalLight(0xfff1e0, 2.4);
    key.position.set(5, 7, 12);
    scene.add(key);
    // a warm terracotta glow that follows the cursor across the glaze
    const glow = new THREE.PointLight(0xd0743f, 45, 16, 2);
    glow.position.set(4, 0, 4);
    scene.add(glow);

    /* ---------- the wall ---------- */
    const COLS = narrow ? 7 : 13;
    const ROWS = narrow ? 11 : 9;
    const SIZE = 1;
    const PITCH = SIZE + 0.09;
    const DEPTH = 0.16;
    const geo = new RoundedBoxGeometry(SIZE, SIZE, DEPTH, 3, 0.045);
    const body = new THREE.MeshStandardMaterial({ color: 0xd9cbb4, roughness: 0.95 });

    const wall = new THREE.Group();
    const baseRot = narrow ? new THREE.Euler(-0.32, -0.18, 0.06) : new THREE.Euler(-0.38, -0.52, 0.04);
    wall.rotation.copy(baseRot);
    wall.position.set(narrow ? 0 : 4.6, narrow ? 1.2 : 0.2, 0);
    scene.add(wall);

    const rand = seeded(11);
    const total = COLS * ROWS;
    const assign: number[] = Array.from({ length: total }, () => Math.floor(rand() * tiles.length));
    const counts = tiles.map((_, m) => assign.filter((a) => a === m).length);
    const slots = tiles.map(() => 0);

    const state: Tile[] = assign.map((m, i) => {
      const c = i % COLS;
      const r = Math.floor(i / COLS);
      const x = (c - (COLS - 1) / 2) * PITCH;
      const y = ((ROWS - 1) / 2 - r) * PITCH;
      const fromCentre = Math.hypot(x, y) / Math.hypot((COLS * PITCH) / 2, (ROWS * PITCH) / 2);
      return {
        mesh: m,
        slot: slots[m]++,
        x,
        y,
        phase: rand() * Math.PI * 2,
        introDelay: fromCentre * 0.55 + rand() * 0.2,
        introZ: -10 - rand() * 10,
        introRot: (rand() - 0.5) * Math.PI * 1.6,
        peelDelay: (1 - r / ROWS) * 0.45 + rand() * 0.25,
        lift: 0,
        tiltX: 0,
        tiltY: 0,
        flip: 0,
      };
    });

    const materials: THREE.MeshPhysicalMaterial[] = [];
    const meshes: THREE.InstancedMesh[] = tiles.map((t, m) => {
      const f = FINISH[t.collection] ?? { roughness: 0.5, clearcoat: 0.2 };
      const face = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: f.roughness,
        clearcoat: f.clearcoat,
        clearcoatRoughness: 0.18,
      });
      materials.push(face);
      // box groups: +x, -x, +y, -y, +z (face), -z (back)
      const mesh = new THREE.InstancedMesh(geo, [body, body, body, body, face, body], Math.max(1, counts[m]));
      mesh.count = counts[m];
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      wall.add(mesh);
      return mesh;
    });

    const textures: THREE.Texture[] = [];
    let alive = true;
    Promise.all(tiles.map((t) => loadTexture(t.src, renderer))).then((loaded) => {
      if (!alive) return loaded.forEach((t) => t?.dispose());
      loaded.forEach((tex, m) => {
        if (!tex) return;
        textures.push(tex);
        materials[m].map = tex;
        materials[m].needsUpdate = true;
      });
      start();
    });

    /* ---------- input ---------- */
    const pointer = { nx: 0, ny: 0, sx: 0, sy: 0, inside: false, lx: 999, ly: 999, power: 0 };
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane();
    const hit = new THREE.Vector3();
    const ndc = new THREE.Vector2();
    const ripples: { x: number; y: number; t0: number }[] = [];

    const toLocal = (clientX: number, clientY: number) => {
      const r = host.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      plane.set(new THREE.Vector3(0, 0, 1), 0).applyMatrix4(wall.matrixWorld);
      if (!raycaster.ray.intersectPlane(plane, hit)) return null;
      return wall.worldToLocal(hit.clone());
    };

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      pointer.inside = e.clientY >= r.top && e.clientY <= r.bottom;
      pointer.nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      const p = toLocal(e.clientX, e.clientY);
      if (p) {
        pointer.lx = p.x;
        pointer.ly = p.y;
      }
    };
    const onLeave = () => (pointer.inside = false);
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button,input,[role=tab]")) return;
      const p = toLocal(e.clientX, e.clientY);
      if (!p) return;
      ripples.push({ x: p.x, y: p.y, t0: performance.now() / 1000 });
      if (ripples.length > 4) ripples.shift();
      // the tile under the cursor turns over
      let best: Tile | null = null;
      let bd = Infinity;
      for (const t of state) {
        const d = (t.x - p.x) ** 2 + (t.y - p.y) ** 2;
        if (d < bd) [bd, best] = [d, t];
      }
      if (best && bd < PITCH * PITCH) gsap.to(best, { flip: best.flip + Math.PI * 2, duration: 1.4, ease: "power3.inOut" });
    };

    if (finePointer && !reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      section.addEventListener("pointerleave", onLeave);
      section.addEventListener("pointerdown", onDown);
    }

    /* ---------- intro + scroll ---------- */
    const progress = { intro: reduce ? 1 : 0, scroll: 0, scrollSmooth: 0 };
    const st = reduce
      ? null
      : ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom top",
          onUpdate: (s) => (progress.scroll = s.progress),
        });

    /* ---------- frame ---------- */
    const dummy = new THREE.Object3D();
    let last = performance.now() / 1000;

    const frame = () => {
      const now = performance.now() / 1000;
      const dt = Math.min(0.05, now - last);
      last = now;
      const k = 1 - Math.exp(-dt * 9);

      pointer.power += ((pointer.inside ? 1 : 0) - pointer.power) * (1 - Math.exp(-dt * 4));
      pointer.sx += (pointer.nx - pointer.sx) * k * 0.5;
      pointer.sy += (pointer.ny - pointer.sy) * k * 0.5;
      progress.scrollSmooth += (progress.scroll - progress.scrollSmooth) * k;
      const sp = progress.scrollSmooth;

      wall.rotation.set(
        baseRot.x + pointer.sy * 0.06 - sp * 0.35,
        baseRot.y + pointer.sx * 0.1 + sp * 0.25,
        baseRot.z,
      );
      glow.position.set(wall.position.x + pointer.lx * 0.8, wall.position.y + pointer.ly * 0.6, 3.5);
      glow.intensity = 45 * pointer.power;

      const R2 = 2.4 * 2.4;
      for (const t of state) {
        // intro: rise out of the dark, staggered from the centre
        const ip = reduce ? 1 : easeOut(clamp01((progress.intro * 1.75 - t.introDelay) / 0.9));
        // pointer: lift and turn towards the cursor
        const d2 = (t.x - pointer.lx) ** 2 + (t.y - pointer.ly) ** 2;
        const f = Math.exp(-d2 / R2) * pointer.power;
        t.lift += (f * 1.15 - t.lift) * k;
        t.tiltX += (-(pointer.ly - t.y) * f * 0.22 - t.tiltX) * k;
        t.tiltY += ((pointer.lx - t.x) * f * 0.22 - t.tiltY) * k;
        // click ripple
        let rz = 0;
        for (const r of ripples) {
          const age = now - r.t0;
          if (age > 3) continue;
          const dist = Math.hypot(t.x - r.x, t.y - r.y);
          const front = dist - age * 7;
          rz += Math.exp(-front * front * 1.4) * Math.exp(-age * 1.3) * 0.9;
        }
        // scroll: peel off the wall, top rows first
        const pp = easeInOut(clamp01((sp * 1.6 - t.peelDelay) / 0.7));
        const wave = reduce ? 0 : Math.sin(now * 0.7 + t.x * 0.35 + t.y * 0.28 + t.phase * 0.15) * 0.07;

        dummy.position.set(
          t.x + pp * t.x * 0.35,
          t.y + pp * (3 + Math.sin(t.phase) * 1.5),
          t.introZ * (1 - ip) + wave + t.lift + rz + pp * (6 + Math.cos(t.phase) * 3),
        );
        dummy.rotation.set(
          t.tiltX + pp * (1.2 + Math.sin(t.phase) * 0.8),
          t.tiltY + t.flip + t.introRot * (1 - ip),
          t.introRot * 0.4 * (1 - ip) + pp * Math.cos(t.phase) * 0.8,
        );
        const s = 0.6 + 0.4 * ip;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        meshes[t.mesh].setMatrixAt(t.slot, dummy.matrix);
      }
      for (const m of meshes) m.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
    };

    /* ---------- lifecycle ---------- */
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the wall filling the frame on tall screens
      camera.position.z = camera.aspect < 1 ? 20 + (1 - camera.aspect) * 6 : 20;
      camera.updateProjectionMatrix();
      if (reduce) frame();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    let running = false;
    let visible = true;
    let started = false;
    const sync = () => {
      const should = !reduce && visible && !document.hidden && started;
      if (should && !running) {
        last = performance.now() / 1000;
        gsap.ticker.add(frame);
      } else if (!should && running) gsap.ticker.remove(frame);
      running = should;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(host);
    document.addEventListener("visibilitychange", sync);

    let introTween: gsap.core.Tween | null = null;
    function start() {
      started = true;
      host!.style.opacity = "1";
      if (reduce) return frame();
      introTween = gsap.to(progress, { intro: 1, duration: 2.6, ease: "power2.out", delay: 0.15 });
      sync();
    }

    return () => {
      alive = false;
      gsap.ticker.remove(frame);
      introTween?.kill();
      gsap.killTweensOf(state);
      st?.kill();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onDown);
      meshes.forEach((m) => m.dispose());
      geo.dispose();
      body.dispose();
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      env.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [tiles]);

  return (
    <div
      ref={hostRef}
      aria-hidden
      className={`opacity-0 transition-opacity duration-1000 ease-[var(--ease-out)] ${className}`}
    />
  );
}
