# 001 — Make the homepage hero visible before JavaScript loads

- **Status**: DONE
- **Commit**: 8339df6 (working tree has uncommitted changes — trust the excerpts below, not the commit)
- **Severity**: HIGH
- **Category**: Performance / Purpose (first impression, LCP)
- **Estimated scope**: 2 files, ~40 lines

## Problem

The homepage hero headline, intro paragraph, CTA buttons, top label and stats row are all animated with Motion's `initial` props. Motion server-renders the `initial` state, so the HTML arrives with the headline translated out of view (`y: 105%`) and everything else at `opacity: 0`. Nothing becomes visible until the JavaScript bundle downloads and hydrates. On a mid-range phone the hero was observed as a blank dark screen for ~3 s.

```tsx
// src/components/home-hero.tsx:47-59 — current
<h1 className="display text-[clamp(3.6rem,11.5vw,11.5rem)] leading-[0.88]" aria-label="Beyond the Surface.">
  {words.map((w, k) => (
    <span key={w} className="block overflow-hidden pb-[0.06em]" aria-hidden>
      <motion.span
        className={`inline-block ${k === 1 ? "italic text-stone" : ""}`}
        initial={reduce ? false : { y: "105%" }}
        animate={{ y: 0 }}
        transition={{ delay: 0.25 + k * 0.12, duration: 1.1, ease: [0.2, 0.75, 0.1, 1] }}
      >
        {w}
      </motion.span>
    </span>
  ))}
</h1>
```

Also hidden until hydration, same file:
- `motion.p` top label (~line 37): `initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 1 }}`
- `motion.div` paragraph + CTAs (~line 62): `initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.9 }}`
- `motion.dl` stats row (~line 80): `initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 1 }}`

## Target

These four entrances become pure CSS keyframes. CSS animations start as soon as the HTML and stylesheet are parsed, without waiting for JavaScript. Values:

- Headline lines: `translateY(105%) → 0`, **900ms**, `cubic-bezier(0.23, 1, 0.32, 1)`, delays **100ms** (line 1) and **220ms** (line 2), `animation-fill-mode: both`.
- Top label: opacity 0 → 1, **600ms**, same curve, delay **0ms**.
- Paragraph + CTAs: opacity 0 → 1 and `translateY(16px) → 0`, **700ms**, same curve, delay **450ms**.
- Stats row: opacity 0 → 1, **600ms**, same curve, delay **650ms**.
- Reduced motion: no movement. Every element only fades in: opacity 0 → 1, **300ms** `ease`, with the same delays.

```css
/* target — append to src/app/globals.css (before the existing prefers-reduced-motion block) */
@keyframes hero-rise { from { transform: translateY(105%); } }
@keyframes hero-fade { from { opacity: 0; } }
@keyframes hero-fade-up { from { opacity: 0; transform: translateY(16px); } }

.hero-line { display: inline-block; animation: hero-rise 900ms var(--ease-out) both; }
.hero-fade { animation: hero-fade 600ms var(--ease-out) both; }
.hero-fade-up { animation: hero-fade-up 700ms var(--ease-out) both; }

@media (prefers-reduced-motion: reduce) {
  .hero-line, .hero-fade, .hero-fade-up { animation: hero-fade 300ms ease both; }
}
```

## Repo conventions to follow

- Design tokens live in the `@theme { … }` block at the top of `src/app/globals.css` (e.g. `--ease-arch: cubic-bezier(0.2, 0.7, 0.1, 1);`). Add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` there if it does not exist yet (plan 003 may already have added it — do not duplicate).
- Per-element delays go in an inline `style={{ animationDelay: "…ms" }}`.
- Keep the scroll parallax (`useScroll`/`useTransform` on the image column) and the rotating image carousel exactly as they are. They are not part of this plan.

## Steps

1. In `src/app/globals.css`, inside `@theme { … }`, add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` if it is not already there.
2. In `src/app/globals.css`, add the `@keyframes` and classes from the Target block, placed directly above the existing `@media (prefers-reduced-motion: reduce)` block.
3. In `src/components/home-hero.tsx`, replace the headline `motion.span` with:
   ```tsx
   <span className={`hero-line ${k === 1 ? "italic text-stone" : ""}`} style={{ animationDelay: `${100 + k * 120}ms` }}>
     {w}
   </span>
   ```
4. Same file: change the top-label `motion.p` to a plain `<p>` with the same `className` plus ` hero-fade`, and `style={{ animationDelay: "0ms" }}`. Remove its `initial`/`animate`/`transition` props.
5. Same file: change the paragraph + CTA `motion.div` to a plain `<div>` with the same `className` plus ` hero-fade-up`, and `style={{ animationDelay: "450ms" }}`.
6. Same file: change the stats `motion.dl` to a plain `<dl>` with the same `className` plus ` hero-fade`, and `style={{ animationDelay: "650ms" }}`.
7. Remove any Motion imports that are now unused (`motion` is still needed for the image column, so keep it if used there). Keep `useReducedMotion` only if it is still referenced.

## Boundaries

- Do NOT touch the image column (`AnimatePresence`, clip-path carousel, Ken Burns scale) or the `useScroll` parallax.
- Do NOT change copy, layout classes or markup structure beyond swapping `motion.*` for plain elements.
- Do NOT edit the global `prefers-reduced-motion` block. Plan 005 owns it.
- Do NOT add dependencies.
- If the code doesn't match the excerpts, STOP and report.

## Verification

- **Mechanical**: `npx tsc --noEmit` and `npx eslint src` pass; `npm run build` succeeds.
- **Before JavaScript loads**: open `/` in Chrome DevTools with JavaScript disabled (Command Menu → "Disable JavaScript"). The headline, paragraph, buttons and stats must all be visible after about 1 s.
- **Feel check**: re-enable JavaScript and use Network → "Slow 4G" with a hard reload. The headline should rise in within about 1 s of the first paint, not after hydration. In the Animations panel at 10% speed, line 2 should start about 120 ms after line 1, both ending smoothly with no overshoot.
- **Reduced motion**: Rendering panel → emulate `prefers-reduced-motion: reduce`. Elements fade in with no vertical movement.
- **Done when**: no `initial={{ opacity: 0` and no `y: "105%"` remain in `home-hero.tsx` outside the image column, and the no-JavaScript test shows the full hero text.
