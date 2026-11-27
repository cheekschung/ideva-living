import Image from "next/image";
import type { Project } from "@/lib/content";
import { PlaceholderTag } from "./ui";

/**
 * Material-led PLACEHOLDER artwork for projects whose photography has not
 * been supplied yet. Each variant evokes the specified material; all are
 * labelled as placeholders so they are never mistaken for project photos.
 */
export function ProjectVisual({
  variant,
  cover,
  className = "",
  tag = true,
  priority = false,
}: {
  variant: Project["visual"];
  cover?: string;
  className?: string;
  tag?: boolean;
  priority?: boolean;
}) {
  if (cover) {
    return (
      <div className={`relative overflow-hidden bg-char ${className}`}>
        <Image src={cover} alt="" fill priority={priority} sizes="(min-width:768px) 60vw, 100vw" className="object-cover" />
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {tag && <PlaceholderTag />}
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>{patterns[variant] ?? patterns.granito}</defs>
        <rect width="400" height="500" fill={`url(#p-${patterns[variant] ? variant : "granito"})`} />
        <rect width="400" height="500" fill="url(#shade)" />
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
      </svg>
    </div>
  );
}

const patterns: Record<Project["visual"], React.ReactNode> = {
  pool: (
    <pattern id="p-pool" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
      <rect width="24" height="24" fill="#e8f4f2" />
      <image href="/img/aqua/oce-013.png" x="1" y="1" width="22" height="22" preserveAspectRatio="xMidYMid slice" />
    </pattern>
  ),
  cement3d: (
    <pattern id="p-cement3d" width="60" height="104" patternUnits="userSpaceOnUse" patternTransform="scale(0.9)">
      <rect width="60" height="104" fill="#d8d0c3" />
      {[0, 52].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path d="M30 0 60 17.3 30 34.6 0 17.3Z" fill="#ece6dc" />
          <path d="M0 17.3 30 34.6V69.3L0 52Z" fill="#9c8f7c" />
          <path d="M60 17.3 30 34.6V69.3L60 52Z" fill="#5d564c" />
        </g>
      ))}
    </pattern>
  ),
  granito: (
    <pattern id="p-granito" width="120" height="120" patternUnits="userSpaceOnUse">
      <rect width="120" height="120" fill="#e4ddd0" />
      {Array.from({ length: 90 }, (_, i) => {
        const x = (i * 37) % 120;
        const y = (i * 53) % 120;
        const r = 1 + ((i * 7) % 5) * 0.7;
        const c = ["#8b7f6d", "#3f3b36", "#b9ab95", "#a0522d", "#f6f2ea"][i % 5];
        return <circle key={i} cx={x} cy={y} r={r} fill={c} />;
      })}
      <path d="M0 0H120V120" fill="none" stroke="#cfc6b6" strokeWidth="1.5" />
    </pattern>
  ),
  terracotta: (
    <pattern id="p-terracotta" width="80" height="80" patternUnits="userSpaceOnUse">
      <rect width="80" height="80" fill="#e6d9c6" />
      <rect x="2" y="2" width="36" height="36" fill="#b0532e" />
      <rect x="42" y="42" width="36" height="36" fill="#a64b28" />
      <rect x="42" y="2" width="36" height="36" fill="#bb6038" />
      <rect x="2" y="42" width="36" height="36" fill="#b45a33" />
    </pattern>
  ),
  encaustic: (
    <pattern id="p-encaustic" width="80" height="80" patternUnits="userSpaceOnUse">
      <rect width="80" height="80" fill="#ece5d8" />
      <circle cx="40" cy="40" r="26" fill="#2f4a46" />
      <path d="M40 14 46 34 66 40 46 46 40 66 34 46 14 40 34 34Z" fill="#ece5d8" />
      <circle cx="40" cy="40" r="5" fill="#b0532e" />
      {[[0, 0], [80, 0], [0, 80], [80, 80]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="14" fill="#92704a" />
      ))}
      <rect width="80" height="80" fill="none" stroke="#d6ccbb" />
    </pattern>
  ),
};
