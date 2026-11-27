# 003 — Faster, iOS-style easing for the product and filter drawers (and shared motion tokens)

- **Status**: DONE
- **Commit**: 8339df6 (working tree has uncommitted changes — trust the excerpts below)
- **Severity**: HIGH
- **Category**: Easing & duration
- **Estimated scope**: 3 files (1 new), ~30 lines

## Problem

Two side drawers in the product explorer slide in with a curve that starts slowly, `[0.7, 0, 0.2, 1]`, and take 500–600 ms. The product drawer opens on every tile click, often several times a minute while browsing, so a slow start makes the whole catalogue feel sluggish.

```tsx
// src/components/product-explorer.tsx:~216-219 — mobile filter drawer, current
initial={{ x: "100%" }}
animate={{ x: 0 }}
exit={{ x: "100%" }}
transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
```

```tsx
// src/components/product-explorer.tsx:~294-297 — product detail drawer, current
initial={{ x: "100%" }}
animate={{ x: 0 }}
exit={{ x: "100%" }}
transition={{ duration: 0.6, ease: [0.7, 0, 0.2, 1] }}
```

Their backdrops (`motion.div` wrappers with `initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}`, ~lines 209 and 287) use Motion's default timing.

## Target

- Drawer panels: **400 ms**, `cubic-bezier(0.32, 0.72, 0, 1)` (iOS-like drawer curve), for both enter and exit.
- Backdrops: opacity over **250 ms**, `cubic-bezier(0.23, 1, 0.32, 1)`.
- A shared motion-token module so later plans reuse the same values instead of hand-typing arrays.

```ts
// target — new file src/lib/motion.ts
export type Bezier = [number, number, number, number];

/** Strong ease-out for UI entering/leaving. */
export const EASE_OUT: Bezier = [0.23, 1, 0.32, 1];
/** Strong ease-in-out for on-screen movement. */
export const EASE_IN_OUT: Bezier = [0.77, 0, 0.175, 1];
/** iOS-like drawer / sheet curve. */
export const EASE_DRAWER: Bezier = [0.32, 0.72, 0, 1];

export const DURATION = { ui: 0.25, drawer: 0.4 } as const;
```

```css
/* target — inside @theme { … } in src/app/globals.css */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

## Repo conventions to follow

- Library helpers live in `src/lib/` (e.g. `src/lib/catalog.ts`) and are imported with the `@/lib/...` alias.
- CSS tokens live in the `@theme { … }` block of `src/app/globals.css` next to `--ease-arch`. Keep `--ease-arch`; other code still uses it.
- The tuple is typed as a mutable `[number, number, number, number]` (not `as const`) because Motion's `ease` prop rejects readonly tuples.

## Steps

1. Create `src/lib/motion.ts` with exactly the content in Target.
2. In `src/app/globals.css`, add the three CSS variables to `@theme { … }`. Skip any that already exist, for example if plan 001 added `--ease-out`.
3. In `src/components/product-explorer.tsx`, add `import { DURATION, EASE_DRAWER, EASE_OUT } from "@/lib/motion";`.
4. Filter drawer panel: set `transition={{ duration: DURATION.drawer, ease: EASE_DRAWER }}`.
5. Product drawer panel: set `transition={{ duration: DURATION.drawer, ease: EASE_DRAWER }}`.
6. Add `transition={{ duration: DURATION.ui, ease: EASE_OUT }}` to both backdrop wrapper `motion.div`s (the ones with `className="fixed inset-0 z-[60] lg:hidden"` and `className="fixed inset-0 z-[70]"`).

## Boundaries

- Do NOT change the product grid animation (`motion.ul layout` / `motion.li`). That is a separate finding.
- Do NOT change drawer markup, widths, or the zoom loupe.
- Do NOT replace `--ease-arch` usages elsewhere.
- Do NOT add dependencies.
- If the code doesn't match the excerpts, STOP and report.

## Verification

- **Mechanical**: `npx tsc --noEmit`, `npx eslint src`, `npm run build` pass.
- **Feel check**: on `/collections`, click a tile.
  - The drawer starts moving immediately and settles softly. There is no hesitation at the start.
  - Animations panel at 10%: the panel covers most of its distance in the first ~150 ms, then eases in.
  - Press Escape mid-open. The drawer reverses from where it is and does not jump.
  - On a phone width (< 1024 px), tap **Filters**: the filter drawer has the same feel.
- **Done when**: `[0.7, 0, 0.2, 1]` no longer appears in `product-explorer.tsx`, and `src/lib/motion.ts` exists.
