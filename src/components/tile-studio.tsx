"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/lib/catalog";
import { useSampleTray } from "./sample-tray";

type Pattern = "single" | "brick" | "blend";
type Light = "day" | "dusk";
type Scene = "pool" | "room";

const GROUTS = [
  { name: "Ivory", value: "#efeae1" },
  { name: "Stone", value: "#9b968e" },
  { name: "Graphite", value: "#2e2c29" },
];

/* ---------- texture generation (canvas) ---------- */

const imgCache = new Map<string, Promise<HTMLImageElement>>();
function loadImg(src: string) {
  if (!imgCache.has(src)) {
    imgCache.set(
      src,
      new Promise((res, rej) => {
        const i = new window.Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = src;
      }),
    );
  }
  return imgCache.get(src)!;
}

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

async function buildTexture(srcs: string[], pattern: Pattern, grout: string, cells = 8, cell = 64, joint = 3) {
  const imgs = await Promise.all(srcs.map(loadImg));
  const size = cells * cell;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = grout;
  g.fillRect(0, 0, size, size);
  const rand = rng(7);
  const draw = (img: HTMLImageElement, x: number, y: number) => {
    const s = Math.min(img.width, img.height) * 0.82; // crop away swatch edges/shadows
    const sx = (img.width - s) / 2 + (rand() - 0.5) * (img.width - s) * 0.5;
    const sy = (img.height - s) / 2 + (rand() - 0.5) * (img.height - s) * 0.5;
    g.drawImage(img, sx, sy, s, s, x + joint / 2, y + joint / 2, cell - joint, cell - joint);
  };
  for (let r = 0; r < cells; r++) {
    const off = pattern === "brick" && r % 2 ? cell / 2 : 0;
    for (let col = -1; col < cells; col++) {
      const img = pattern === "blend" ? imgs[Math.floor(rand() * imgs.length)] : imgs[0];
      const x = col * cell + off;
      draw(img, x, r * cell);
      if (x < 0) draw(img, x + size, r * cell);
    }
  }
  return c.toDataURL("image/jpeg", 0.86);
}

/* ---------- component ---------- */

export function TileStudio({
  poolTiles,
  wallMaterials,
  floorMaterials,
  compact = false,
}: {
  poolTiles: Product[];
  wallMaterials: Product[];
  floorMaterials: Product[];
  compact?: boolean;
}) {
  const [scene, setScene] = useState<Scene>("pool");
  const [series, setSeries] = useState("All");
  const [primary, setPrimary] = useState<Product>(poolTiles.find((p) => p.code === "OCE-013") ?? poolTiles[0]);
  const [blend, setBlend] = useState<Product[]>([]);
  const [pattern, setPattern] = useState<Pattern>("single");
  const [grout, setGrout] = useState(GROUTS[0].value);
  const [light, setLight] = useState<Light>("day");
  const [tex, setTex] = useState<string | null>(null);
  const [wall, setWall] = useState<Product>(wallMaterials[0]);
  const [floor, setFloor] = useState<Product>(floorMaterials[0]);
  const [view, setView] = useState({ rot: -18, tilt: 56 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const { toggle, has } = useSampleTray();

  const seriesList = useMemo(() => ["All", ...new Set(poolTiles.map((p) => p.series))], [poolTiles]);
  const visible = series === "All" ? poolTiles : poolTiles.filter((p) => p.series === series);
  const active = scene === "pool" ? primary : wall;

  useEffect(() => {
    let live = true;
    const set = pattern === "blend" && blend.length ? blend : [primary];
    buildTexture(set.map((p) => p.image), pattern, grout).then((t) => live && setTex(t));
    return () => {
      live = false;
    };
  }, [primary, blend, pattern, grout]);

  const pick = (p: Product) => {
    if (pattern === "blend") {
      setBlend((b) => (b.some((x) => x.code === p.code) ? b.filter((x) => x.code !== p.code) : b.length >= 4 ? b : [...b, p]));
    }
    setPrimary(p);
  };

  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    setView((v) => ({ rot: Math.max(-60, Math.min(60, v.rot + dx * 0.25)), tilt: Math.max(30, Math.min(70, v.tilt - dy * 0.2)) }));
  };
  const onUp = () => {
    drag.current = null;
    setDragging(false);
  };

  return (
    <div className={`grid grid-cols-1 bg-ink text-ivory ${compact ? "" : "lg:min-h-[calc(100svh-5rem)]"} lg:grid-cols-12`}>
      {/* ---------- viewport ---------- */}
      <div className="relative min-h-[420px] overflow-hidden lg:col-span-8 lg:min-h-[640px]">
        <div className="absolute left-4 top-4 z-20 flex gap-px bg-ivory/10 md:left-6 md:top-6" role="tablist" aria-label="Scene">
          {(["pool", "room"] as Scene[]).map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={scene === s}
              onClick={() => setScene(s)}
              className={`label px-4 py-2.5 transition-colors ${scene === s ? "bg-ivory text-char" : "bg-ink/70 hover:bg-ivory/10"}`}
            >
              {s === "pool" ? "Pool" : "Room"}
            </button>
          ))}
        </div>
        <p className="label absolute bottom-4 left-4 z-20 text-ivory/50 md:bottom-6 md:left-6">
          {scene === "pool" ? "Drag to orbit · visualisation only — confirm with physical samples" : "Visualisation only — confirm with physical samples"}
        </p>

        <AnimatePresence mode="wait">
          {scene === "pool" ? (
            <motion.div
              key="pool"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              <PoolScene tex={tex} light={light} rot={view.rot} tilt={view.tilt} dragging={dragging} />
            </motion.div>
          ) : (
            <motion.div key="room" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0">
              <RoomScene wall={wall.image} floor={floor.image} light={light} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ---------- controls ---------- */}
      <aside className="flex flex-col gap-7 border-t border-ivory/10 p-5 md:p-8 lg:col-span-4 lg:border-l lg:border-t-0" aria-label="Tile Studio controls">
        {scene === "pool" ? (
          <>
            <div>
              <p className="label text-ivory/50">01 — Series</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {seriesList.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSeries(s)}
                    aria-pressed={series === s}
                    className={`label border px-3 py-1.5 transition-colors ${series === s ? "border-ivory bg-ivory text-char" : "border-ivory/20 hover:border-ivory/60"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <p className="label text-ivory/50">02 — Finish {pattern === "blend" && <span className="text-stone">· pick up to 4</span>}</p>
                <p className="label text-ivory/40">{visible.length}</p>
              </div>
              <ul className={`no-scrollbar mt-3 grid grid-cols-7 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-10 lg:grid-cols-7 ${compact ? "max-h-32" : "max-h-56"}`}>
                {visible.map((p) => {
                  const inBlend = blend.some((b) => b.code === p.code);
                  const on = pattern === "blend" ? inBlend : primary.code === p.code;
                  return (
                    <li key={p.code}>
                      <button
                        onClick={() => pick(p)}
                        aria-pressed={on}
                        aria-label={`${p.code}, ${p.series}, ${p.colour}`}
                        title={p.code}
                        className={`relative block aspect-square w-full overflow-hidden outline-offset-2 transition-transform hover:scale-105 ${on ? "outline outline-2 outline-ivory" : ""}`}
                      >
                        <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <Seg label="03 — Pattern" value={pattern} onChange={(v) => { setPattern(v as Pattern); if (v === "blend" && !blend.length) setBlend([primary]); }} options={[["single", "Grid"], ["brick", "Brick"], ["blend", "Blend"]]} />
              <Seg label="04 — Light" value={light} onChange={(v) => setLight(v as Light)} options={[["day", "Midday"], ["dusk", "Dusk"]]} />
            </div>
            <div>
              <p className="label text-ivory/50">05 — Grout</p>
              <div className="mt-3 flex gap-3">
                {GROUTS.map((g) => (
                  <button
                    key={g.value}
                    onClick={() => setGrout(g.value)}
                    aria-pressed={grout === g.value}
                    className={`label flex items-center gap-2 ${grout === g.value ? "text-ivory" : "text-ivory/50"}`}
                  >
                    <span className={`h-4 w-4 border ${grout === g.value ? "border-ivory" : "border-ivory/30"}`} style={{ background: g.value }} />
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <MaterialPicker label="01 — Wall" items={wallMaterials} value={wall} onChange={setWall} />
            <MaterialPicker label="02 — Floor" items={floorMaterials} value={floor} onChange={setFloor} />
            <Seg label="03 — Light" value={light} onChange={(v) => setLight(v as Light)} options={[["day", "Daylight"], ["dusk", "Evening"]]} />
          </>
        )}

        {/* close-up */}
        <div className="mt-auto grid grid-cols-[7rem_1fr] gap-5 border-t border-ivory/10 pt-6">
          <Loupe src={active.image} />
          <div className="flex flex-col justify-between">
            <div>
              <p className="label text-ivory/50">{active.series}</p>
              <p className="display mt-1 text-3xl">{active.code}</p>
              <p className="mt-1 text-sm text-ivory/60">
                {[active.material, active.size, active.colour].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => toggle(active.code)} className={`btn py-2 text-xs ${has(active.code) ? "btn-light" : "btn-line"}`}>
                <span>{has(active.code) ? "✓ In sample tray" : "+ Sample"}</span>
              </button>
              {!compact && (
                <Link href={`/contact?intent=quotation&finish=${encodeURIComponent(active.code)}`} className="btn btn-line py-2 text-xs">
                  <span>Quote this finish</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Seg({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div>
      <p className="label text-ivory/50">{label}</p>
      <div className="mt-3 flex border border-ivory/20">
        {options.map(([v, l]) => (
          <button
            key={v}
            onClick={() => onChange(v)}
            aria-pressed={value === v}
            className={`label flex-1 px-2 py-2 transition-colors ${value === v ? "bg-ivory text-char" : "hover:bg-ivory/10"}`}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function MaterialPicker({ label, items, value, onChange }: { label: string; items: Product[]; value: Product; onChange: (p: Product) => void }) {
  return (
    <div>
      <p className="label text-ivory/50">{label}</p>
      <ul className="mt-3 grid grid-cols-6 gap-1.5">
        {items.map((p) => (
          <li key={p.code}>
            <button
              onClick={() => onChange(p)}
              aria-pressed={value.code === p.code}
              aria-label={p.code}
              title={p.code}
              className={`relative block aspect-square w-full overflow-hidden outline-offset-2 ${value.code === p.code ? "outline outline-2 outline-ivory" : ""}`}
            >
              <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Close-up with a magnifying loupe that follows the pointer. */
function Loupe({ src }: { src: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      className="relative aspect-square cursor-zoom-in overflow-hidden bg-char"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
      }}
      onPointerLeave={() => setPos(null)}
    >
      <Image src={src} alt="Close-up of the selected material" fill sizes="112px" className="object-cover" />
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos ? 1 : 0,
          backgroundImage: `url(${src})`,
          backgroundSize: "320%",
          backgroundPosition: pos ? `${pos.x}% ${pos.y}%` : "50% 50%",
        }}
      />
    </div>
  );
}

/* ---------- scenes ---------- */

const W = 640; // pool length (px)
const H = 300; // pool width
const D = 90; // pool depth
const PAD = 120; // deck margin

function PoolScene({ tex, light, rot, tilt, dragging }: { tex: string | null; light: Light; rot: number; tilt: number; dragging: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1.2, Math.min(e.contentRect.width / (W + PAD * 2), e.contentRect.height / (H + PAD * 2)) * 0.95)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const tile = tex ? `url(${tex})` : undefined;
  const face = (extra: React.CSSProperties): React.CSSProperties => ({
    position: "absolute",
    backgroundImage: tile,
    backgroundSize: "128px 128px",
    backgroundColor: "#4c8f93",
    backfaceVisibility: "visible",
    ...extra,
  });
  const deck = "url(/img/products/arch-113.jpg)";
  const deckStyle: React.CSSProperties = { position: "absolute", backgroundImage: deck, backgroundSize: "180px", backgroundColor: "#d9d2c6" };

  return (
    <div
      ref={box}
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          light === "day"
            ? "radial-gradient(120% 80% at 50% 0%, #2a2926 0%, #121110 70%)"
            : "radial-gradient(120% 80% at 70% 0%, #3a2a22 0%, #100d0c 70%)",
        perspective: "1800px",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          marginLeft: -(W + PAD * 2) / 2,
          marginTop: -(H + PAD * 2) / 2,
          width: W + PAD * 2,
          height: H + PAD * 2,
          transformStyle: "preserve-3d",
          transform: `scale(${scale}) rotateX(${tilt}deg) rotateZ(${rot}deg)`,
          transition: dragging ? "none" : "transform 200ms cubic-bezier(0.23, 1, 0.32, 1)",
        }}
      >
        {/* deck — four strips framing the basin */}
        <div style={{ ...deckStyle, left: 0, top: 0, width: W + PAD * 2, height: PAD }} />
        <div style={{ ...deckStyle, left: 0, top: PAD + H, width: W + PAD * 2, height: PAD }} />
        <div style={{ ...deckStyle, left: 0, top: PAD, width: PAD, height: H }} />
        <div style={{ ...deckStyle, left: PAD + W, top: PAD, width: PAD, height: H }} />
        {/* coping */}
        <div style={{ position: "absolute", left: PAD - 8, top: PAD - 8, width: W + 16, height: H + 16, border: "8px solid #ebe6dc", boxShadow: "0 0 0 1px rgba(0,0,0,.08)", transform: "translateZ(1px)" }} />

        {/* basin */}
        <div style={{ position: "absolute", left: PAD, top: PAD, width: W, height: H, transformStyle: "preserve-3d" }}>
          <div style={face({ inset: 0, transform: `translateZ(-${D}px)`, filter: "brightness(0.78)" })} />
          <div style={face({ left: 0, top: 0, width: W, height: D, transformOrigin: "top", transform: "rotateX(-90deg)", filter: "brightness(0.9)" })} />
          <div style={face({ left: 0, top: H - D, width: W, height: D, transformOrigin: "bottom", transform: "rotateX(90deg)", filter: "brightness(1.05)" })} />
          <div style={face({ left: 0, top: 0, width: D, height: H, transformOrigin: "left", transform: "rotateY(90deg)", filter: "brightness(0.85)" })} />
          <div style={face({ left: W - D, top: 0, width: D, height: H, transformOrigin: "right", transform: "rotateY(-90deg)", filter: "brightness(0.95)" })} />
          {/* water */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: "translateZ(-6px)",
              background:
                light === "day"
                  ? "linear-gradient(160deg, rgba(190,240,240,.28), rgba(20,110,120,.22))"
                  : "linear-gradient(160deg, rgba(255,190,140,.18), rgba(10,40,60,.38))",
            }}
          />
          <div
            className="caustics"
            style={{
              position: "absolute",
              inset: 0,
              transform: "translateZ(-5px)",
              backgroundImage:
                "radial-gradient(closest-side, rgba(255,255,255,.22), transparent 70%), radial-gradient(closest-side, rgba(255,255,255,.16), transparent 70%)",
              backgroundSize: "70px 46px, 54px 80px",
              animation: "caustic-a 9s linear infinite, ripple 4s ease-in-out infinite",
            }}
          />
        </div>
      </div>
      {light === "dusk" && (
        <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(200deg, rgba(255,140,70,.22), rgba(20,10,40,.35))", mixBlendMode: "multiply" }} />
      )}
    </div>
  );
}

function RoomScene({ wall, floor, light }: { wall: string; floor: string; light: Light }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ perspective: "1100px", background: "#151413" }}>
      {/* back wall */}
      <div
        className="absolute inset-x-[8%] top-[6%] h-[62%] transition-[background-image] duration-700"
        style={{ backgroundImage: `url(${wall})`, backgroundSize: "22% auto", boxShadow: "inset 0 -60px 80px rgba(0,0,0,.25)" }}
      />
      {/* floor */}
      <div
        className="absolute inset-x-[-30%] top-[68%] h-[90%] origin-top"
        style={{ backgroundImage: `url(${floor})`, backgroundSize: "18% auto", transform: "rotateX(72deg)" }}
      />
      {/* side walls (plaster) */}
      <div className="absolute left-0 top-0 h-full w-[8%] bg-gradient-to-r from-[#2a2825] to-[#3a3733]" />
      <div className="absolute right-0 top-0 h-full w-[8%] bg-gradient-to-l from-[#2a2825] to-[#3a3733]" />
      {/* bench + vessel silhouettes for scale */}
      <div className="absolute left-[30%] top-[58%] h-[6%] w-[40%] bg-[#6b4f36] shadow-[0_30px_40px_rgba(0,0,0,.45)]" />
      <div className="absolute left-[33%] top-[64%] h-[8%] w-[2%] bg-[#4f3a28]" />
      <div className="absolute left-[65%] top-[64%] h-[8%] w-[2%] bg-[#4f3a28]" />
      <div className="absolute left-[54%] top-[46%] h-[12%] w-[6%] rounded-t-full bg-[#cdbfa8] shadow-[0_8px_20px_rgba(0,0,0,.3)]" />
      {/* light */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            light === "day"
              ? "radial-gradient(80% 60% at 20% 10%, rgba(255,250,235,.22), transparent 60%), linear-gradient(transparent 60%, rgba(0,0,0,.35))"
              : "radial-gradient(40% 40% at 50% 30%, rgba(255,190,120,.25), transparent 70%), linear-gradient(rgba(10,8,20,.45), rgba(0,0,0,.55))",
        }}
      />
    </div>
  );
}
