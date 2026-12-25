# 002 — Let guests pause house photos

- **Status**: DONE
- **Commit**: 19fdb46
- **Severity**: MEDIUM
- **Category**: Accessibility and interruption
- **Estimated scope**: 2 files, a button and a CSS state selector

## Problem

`components/hero-carousel.tsx:16` sets `const loopDuration = photos.length * 35;`. The three photos pan for 105 seconds. At `app/globals.css:82` the animation runs once and holds the final frame.

```css
@media (prefers-reduced-motion: no-preference) {
  .hero-slider .slick-track {
    animation: hero-scroll var(--loop-duration) linear forwards;
  }
}
```

Guests have no way to stop on a photo during that pass.

## Target

Add an immediately operable, high-contrast, circular 44px control in the upper right of the house photos. Pause and resume at the current position. Keep the existing rate, path and final frame. Hide the control for reduced motion and after completion.

```css
.hero-carousel[data-paused] .slick-track {
  animation-play-state: paused;
}
```

## Repo conventions to follow

Use the existing client component and Lucide icons, as in `components/room-carousel.tsx:100`. The CTA group occupies the bottom of the hero at `app/page.tsx:99`. Use the global media query and existing `tap-control` interaction styles.

## Steps

1. In `components/hero-carousel.tsx`, import `Pause` and `Play` from `lucide-react` and `useState` from React. Initialize `paused` and `finished` to false. Add `data-paused={paused || undefined}` to the section.
2. Attach an animation-end handler to the slider wrapper. Only set `finished` for `event.animationName === "hero-scroll"`. Keep the completed pass stationary across preference switches by retaining its final position or disabling replay once finished.
3. After the wrapper, render the following button while unfinished. CSS should respond to live motion preference changes.

```tsx
{!finished && (
  <button
    type="button"
    className="tap-control absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-ink/75 text-white focus-visible:outline-white motion-reduce:hidden sm:top-5 sm:right-5"
    aria-label={paused ? "Resume house photos" : "Pause house photos"}
    onClick={() => setPaused((current) => !current)}
  >
    {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
  </button>
)}
```

4. Add the CSS target under the existing no-preference hero rule in `app/globals.css`. Ensure a live change to reduced motion stops movement and hides the button. If the preference returns to normal after completion, prevent the track from restarting without controls.

## Boundaries

Keep hero dimensions, the Slick clone layout, image loading, CTAs and caption placement. Avoid new libraries, timers and extra animation. Report drift from the excerpt before editing.

## Verification

- **Mechanical** — Run `npm run typecheck` and `npm run test:browser`. Both should pass.
- **Feel check** — On mobile and desktop pause halfway through a photo. Inspect the animation at 10% playback and step through a pause and resume. Check that the same pixel position holds while paused and resumes continuously. Verify keyboard activation, visible focus, control clearance from the title and links, and accessible action labels. Emulate reduced motion live and at reload. Seek near the end in DevTools, let it finish and toggle the preference again.
- **Done when** — There is one usable control throughout the active pass, a static hero under reduced motion, and no replay or jump after completion.
