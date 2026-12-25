# 001 — Respect reduced motion after swiping

- **Status**: DONE
- **Commit**: 19fdb46
- **Severity**: MEDIUM
- **Category**: Accessibility and interruption
- **Estimated scope**: 1 file, one event subscription

## Problem

`components/room-carousel.tsx:50` configures both the room carousel and gallery.

```tsx
const carouselOptions = {
  loop: true,
  breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
};
```

Embla's drag release chooses a separate speed before emitting pointerUp in `node_modules/embla-carousel/esm/embla-carousel.esm.js:382`. A swipe can still coast after the user lifts a finger.

## Target

Keep the current duration of 0 for reduced motion. After release, immediately settle the snap Embla selected when the current preference is reduce.

```tsx
function settleReducedSwipe(carousel: NonNullable<CarouselApi>) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    carousel.scrollTo(carousel.selectedScrollSnap(), true);
  }
}
```

## Repo conventions to follow

Use the existing `useCarouselSelection` effect and its `updateSelection` subscription at `components/room-carousel.tsx:59`. The carousel API's jump argument matches `components/ui/carousel.tsx:82`.

## Steps

1. Place the named handler above inside the effect after its API guard.
2. Register `api.on("pointerUp", settleReducedSwipe)` alongside the selection listeners. Remove it with `api.off("pointerUp", settleReducedSwipe)` in the same cleanup.
3. Retain the breakpoint, direct finger tracking, and immediate keyboard callbacks. Embla sets the scroll duration before checking distance, so jumping to the current target cancels release momentum even when the target distance is zero.

## Boundaries

Limit changes to the shared hook in `components/room-carousel.tsx`. Keep existing selections, looping, focus, announcements and the installed version of Embla. Avoid changing the library or adding dependencies. Report drift from the excerpt before editing.

## Verification

- **Mechanical** — Run `npm run typecheck` and `npm run test:browser`. Both should pass.
- **Feel check** — On a phone try a short drag, fast swipe and reversal in each carousel. Inspect a slow-motion recording frame by frame at 10% playback. With reduced motion, the selected photo should be settled on the first rendered frame after release and stay still. Toggle the OS setting while the page is open, then check that normal momentum returns. Confirm arrow keys, Enter and Space switch immediately.
- **Done when** — Both carousels respond to live preference changes and preserve the selected photo, caption and counter.
