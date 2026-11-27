# 002 — Make the Tile Studio pool follow the finger exactly while dragging

- **Status**: DONE
- **Commit**: 8339df6 (working tree has uncommitted changes — trust the excerpts below)
- **Severity**: HIGH
- **Category**: Interruptibility / gesture tracking
- **Estimated scope**: 1 file, ~10 lines

## Problem

The 3D pool scene is rotated by dragging. Every `pointermove` updates the view state, and the scene element has a CSS transition on `transform`. Each new position therefore animates over 150 ms instead of applying immediately, so the pool visibly trails behind the pointer and "swims" after release. Direct manipulation must track 1:1.

```tsx
// src/components/tile-studio.tsx:118-130 — current
const onDown = (e: React.PointerEvent) => {
  drag.current = { x: e.clientX, y: e.clientY };
  (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
};
const onMove = (e: React.PointerEvent) => {
  if (!drag.current) return;
  const dx = e.clientX - drag.current.x;
  const dy = e.clientY - drag.current.y;
  drag.current = { x: e.clientX, y: e.clientY };
  setView((v) => ({ rot: Math.max(-60, Math.min(60, v.rot + dx * 0.25)), tilt: Math.max(30, Math.min(70, v.tilt - dy * 0.2)) }));
};
const onUp = () => (drag.current = null);
```

```tsx
// src/components/tile-studio.tsx:~400 (inside PoolScene, the scene "world" div) — current
transform: `scale(${scale}) rotateX(${tilt}deg) rotateZ(${rot}deg)`,
transition: "transform 0.15s linear",
```

A second issue: `setPointerCapture` is called on `e.target`, which can be any child face of the pool. Capture should go on the element that owns the handlers (`e.currentTarget`).

## Target

- While a drag is in progress: **no transition**, so the transform applies on the same frame.
- When not dragging (for example the scale changing on resize): `transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1)`.
- Pointer capture on `e.currentTarget`.

## Repo conventions to follow

- `PoolScene` is a function component in the same file that receives `rot`, `tilt`, `light`, `tex` as props. Add one boolean prop, `dragging`, the same way.
- Inline styles are used for the 3D scene, so keep the change inline.

## Steps

1. In `TileStudio`, add state next to `view`: `const [dragging, setDragging] = useState(false);`
2. In `onDown`, replace the capture line with `e.currentTarget.setPointerCapture(e.pointerId);` and add `setDragging(true);`.
3. Replace `onUp` with:
   ```tsx
   const onUp = () => {
     drag.current = null;
     setDragging(false);
   };
   ```
4. Pass the prop: `<PoolScene tex={tex} light={light} rot={view.rot} tilt={view.tilt} dragging={dragging} />`.
5. In `PoolScene`'s props type and destructuring, add `dragging: boolean`.
6. Replace `transition: "transform 0.15s linear",` with:
   ```tsx
   transition: dragging ? "none" : "transform 200ms cubic-bezier(0.23, 1, 0.32, 1)",
   ```

## Boundaries

- Do NOT change the rotation sensitivity (`0.25`, `0.2`) or the clamp ranges.
- Do NOT touch texture generation, the room scene, the controls panel or the caustics animation.
- Do NOT add dependencies.
- If the code doesn't match the excerpts, STOP and report.

## Verification

- **Mechanical**: `npx tsc --noEmit`, `npx eslint src`, `npm run build` all pass.
- **Feel check**: open `/studio` and drag quickly left and right.
  - The pool edge stays under the cursor with no trailing or catch-up after you stop.
  - Releasing the pointer leaves the pool exactly where it was. Nothing keeps moving.
  - Resize the window: the scene still rescales smoothly over about 200 ms.
  - On a real phone, a finger drag tracks 1:1 and does not scroll the page (`touch-none` is already on the container).
- **Done when**: the string `"transform 0.15s linear"` no longer exists and dragging shows no lag in a screen recording at 60 fps.
