# 005 — Respect "reduce motion" properly: drop movement, keep gentle feedback

- **Status**: DONE
- **Commit**: 8339df6 (working tree has uncommitted changes — trust the excerpts below)
- **Severity**: MEDIUM
- **Category**: Accessibility
- **Estimated scope**: 4 files (1 new), ~30 lines
- **Depends on**: 001 (do 001 first; it adds hero reduced-motion rules this plan must keep)

## Problem

Two problems with the current reduced-motion handling:

1. **The CSS rule removes all feedback.** It sets every transition and animation to 0.01 ms, so hover colour changes, link underlines and fades snap instantly. Reduced motion should mean fewer and gentler animations, not none.

```css
/* src/app/globals.css:~164-173 — current */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

2. **Most JavaScript animations ignore the setting.** Only `src/components/reveal.tsx` and `src/components/home-hero.tsx` check `useReducedMotion()`. These still slide and scale for users who asked for less motion:
   - the menu link rise in `header.tsx`
   - the drawers sliding `x: "100%"` in `product-explorer.tsx`
   - the product grid `y`/`layout` animations
   - the lightbox `x: ±40` in `gallery.tsx`
   - the cursor-follow preview `scale` in `collection-index.tsx`
   - the project grid in `project-list.tsx`

   CSS media queries do not affect Motion's JavaScript-driven transforms.

The decorative water caustics in the Tile Studio (`animation: "caustic-a 9s linear infinite, ripple 4s ease-in-out infinite"`, inline style in `src/components/tile-studio.tsx` ~line 439) also loop forever.

## Target

- Wrap the public site in Motion's `<MotionConfig reducedMotion="user">`. With reduce on, Motion disables transform and layout animations but keeps opacity, so drawers and menus fade instead of sliding.
- Replace the global CSS block with one that keeps colour, opacity and underline transitions but drops movement, keeps smooth scrolling off, and stops the infinite caustics:

```css
/* target — replaces the block above in src/app/globals.css */
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *,
  *::before,
  *::after {
    /* keep fades & colour feedback, drop movement */
    transition-property: opacity, color, background-color, border-color, background-size, outline-color !important;
  }
  .caustics { animation: none !important; }
}
```

Keep any `.hero-line, .hero-fade, .hero-fade-up` reduced-motion rule that plan 001 added. It is a separate `@media` block and must not be removed.

## Repo conventions to follow

- Client-only wrappers live in `src/components/` with `"use client"` at the top. Exemplar: `src/components/sample-tray.tsx`, which exports `SampleTrayProvider` and is used in `src/app/(site)/layout.tsx`.
- The public-site layout is `src/app/(site)/layout.tsx`:
  ```tsx
  <SampleTrayProvider>
    <Header settings={settings} />
    <main id="main">{children}</main>
    <Footer />
  </SampleTrayProvider>
  ```

## Steps

1. Create `src/components/motion-provider.tsx`:
   ```tsx
   "use client";

   import { MotionConfig } from "motion/react";

   /** Honour the OS "reduce motion" setting for every Motion animation on the site. */
   export function MotionProvider({ children }: { children: React.ReactNode }) {
     return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
   }
   ```
2. In `src/app/(site)/layout.tsx`, import `MotionProvider` from `@/components/motion-provider` and wrap the existing `<SampleTrayProvider>…</SampleTrayProvider>` in `<MotionProvider>…</MotionProvider>`.
3. In `src/app/globals.css`, replace the reduced-motion block quoted in Problem with the Target block. Leave plan 001's hero `@media` block intact.
4. In `src/components/tile-studio.tsx`, find the inline-styled div whose style contains `animation: "caustic-a 9s linear infinite, ripple 4s ease-in-out infinite"` and add `className="caustics"` to it. Do not change its style object.

## Boundaries

- Do NOT remove the existing `useReducedMotion()` checks in `reveal.tsx` and `home-hero.tsx`; they still help.
- Do NOT change any animation values for users without reduced motion.
- Do NOT apply `MotionProvider` to `/admin`.
- Do NOT add dependencies.
- If the code doesn't match the excerpts, STOP and report.

## Verification

- **Mechanical**: `npx tsc --noEmit`, `npx eslint src`, `npm run build` pass.
- **Feel check**: DevTools → Rendering → "Emulate CSS prefers-reduced-motion: reduce", then:
  - Open the menu: it appears without links sliding up.
  - On `/collections`, click a tile: the drawer appears without sliding in from the right.
  - Toggle a filter: cards change without moving or reflowing animatedly.
  - Hover a button: the colour change still eases rather than snapping.
  - On `/studio`, the water caustics are still and not looping.
- **Without** the emulation: confirm everything behaves exactly as before.
- **Done when**: `MotionConfig reducedMotion="user"` wraps the site and `transition-duration: 0.01ms` no longer exists in `globals.css`.
