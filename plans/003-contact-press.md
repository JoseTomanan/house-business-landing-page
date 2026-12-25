# 003 — Limit contact press feedback to links

- **Status**: DONE
- **Commit**: 19fdb46
- **Severity**: LOW
- **Category**: Purpose and frequency
- **Estimated scope**: 1 file, two selectors

## Problem

At `app/page.tsx:75` a static contact shares a class with the links at line 66.

```tsx
<span key={label} className="contact-link col-span-2" title={label}>
```

In `app/globals.css:139` and `app/globals.css:147` the selectors `.contact-link,` and `.contact-link:active:not(:focus-visible),` apply press feedback to this text. It appears actionable on touch.

## Target

```css
  a.contact-link,
  /* In the active selector group */
  a.contact-link:active:not(:focus-visible),
```

Preserve `transition: scale 140ms cubic-bezier(0.23, 1, 0.32, 1)` and `scale: 0.97` for actionable contacts under the current no-preference query.

## Repo conventions to follow

Follow the existing link-only `a.contact-link:active` rule in `app/globals.css:120`.

## Steps

1. Narrow the selector at line 139 to `a.contact-link,`.
2. Narrow the selector at line 147 to `a.contact-link:active:not(:focus-visible),`.

## Boundaries

Keep shared styling for footer text, current hover gating, keyboard focus and all other press selectors intact. No new dependencies. Report drift from the excerpt before editing.

## Verification

- **Mechanical** — Run `npm run typecheck` and `npm run test:browser`. Both should pass.
- **Feel check** — Press the text and a link on a phone. Slow playback to 10% and step through the press. Only the link should scale. Check that keyboard focus and reduced motion keep both still.
- **Done when** — The static span retains its layout and has no press transition, and links keep their 140ms feedback.
