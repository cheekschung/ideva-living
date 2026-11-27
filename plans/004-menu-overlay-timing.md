# 004 — Tighten the full-screen menu: faster wipe, quicker link stagger, snappier close

- **Status**: DONE
- **Commit**: 8339df6 (working tree has uncommitted changes — trust the excerpts below)
- **Severity**: MEDIUM
- **Category**: Easing & duration
- **Estimated scope**: 1 file, ~15 lines
- **Depends on**: 003 (uses `src/lib/motion.ts`)

## Problem

The site menu opens with a 700 ms clip-path wipe on a slow-start curve. The links then wait 250 ms before staggering in at 600 ms each. With 8 links, the last one finishes about 1.2 s after the tap. Close uses the same 700 ms. The menu is the main way around the site on mobile, so it is opened often.

```tsx
// src/components/header.tsx:~118-121 — overlay, current
initial={{ clipPath: "inset(0 0 100% 0)" }}
animate={{ clipPath: "inset(0 0 0% 0)" }}
exit={{ clipPath: "inset(0 0 100% 0)" }}
transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}
```

```tsx
// src/components/header.tsx:~128-130 — each link, current
initial={{ opacity: 0, y: 30 }}
animate={{ opacity: 1, y: 0 }}
transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease: [0.2, 0.7, 0.1, 1] }}
```

```tsx
// src/components/header.tsx:~153-156 — hover image crossfade, current
initial={{ opacity: 0, scale: 1.06 }}
animate={{ opacity: 1, scale: 1 }}
exit={{ opacity: 0 }}
transition={{ duration: 0.7 }}
```

## Target

- Overlay open: clip-path wipe **450 ms**, `EASE_DRAWER` `[0.32, 0.72, 0, 1]`.
- Overlay close (asymmetric, faster): **300 ms**, `EASE_IN_OUT` `[0.77, 0, 0.175, 1]`.
- Links: `y: 16 → 0` with opacity, **400 ms**, `EASE_OUT` `[0.23, 1, 0.32, 1]`, delay `0.1 + i * 0.04` s. The last of 8 links finishes about 0.78 s after the tap.
- Hover image crossfade: **350 ms**, `EASE_OUT`.

## Repo conventions to follow

- Import motion tokens from `@/lib/motion` (created in plan 003): `EASE_OUT`, `EASE_IN_OUT`, `EASE_DRAWER`.
- Motion supports a per-state transition on `exit`: `exit={{ clipPath: "…", transition: { … } }}`.

## Steps

1. In `src/components/header.tsx`, add `import { EASE_DRAWER, EASE_IN_OUT, EASE_OUT } from "@/lib/motion";`.
2. Overlay `motion.div`: set
   ```tsx
   exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.3, ease: EASE_IN_OUT } }}
   transition={{ duration: 0.45, ease: EASE_DRAWER }}
   ```
   and leave `initial`/`animate` unchanged.
3. Link `motion.li`: set `initial={{ opacity: 0, y: 16 }}` and `transition={{ delay: 0.1 + i * 0.04, duration: 0.4, ease: EASE_OUT }}`.
4. Hover image `motion.div`: set `transition={{ duration: 0.35, ease: EASE_OUT }}`.

## Boundaries

- Do NOT change the menu markup, link list, or the hamburger icon (separate LOW finding).
- Do NOT change the header bar's scroll background transition.
- Do NOT add dependencies.
- If the code doesn't match the excerpts, STOP and report.

## Verification

- **Mechanical**: `npx tsc --noEmit`, `npx eslint src`, `npm run build` pass.
- **Feel check**: tap **Menu** repeatedly on desktop and on a phone width.
  - The black panel begins its wipe immediately, with no slow start.
  - Links ripple in quickly. The last link is fully in before you could reach to tap it.
  - Closing is clearly faster than opening and does not linger.
  - Tap Menu and then Close mid-wipe: the panel reverses from its current position without restarting.
  - Animations panel at 10%: link delays step evenly about 40 ms apart.
- **Done when**: no `[0.7, 0, 0.2, 1]` or `duration: 0.7` remain in `header.tsx`.
