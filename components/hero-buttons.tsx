"use client";

import type { MouseEvent } from "react";

function scrollToSection(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.detail === 0 ||
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const { hash } = event.currentTarget;
  const section = document.querySelector<HTMLElement>(hash);
  if (!section) return;

  event.preventDefault();
  if (window.location.hash !== hash) {
    window.history.pushState(null, "", hash);
  }
  section.focus({ preventScroll: true });
  section.scrollIntoView({ behavior: "smooth" });
}

export function HeroButtons() {
  return (
    <nav className="flex items-center justify-between gap-5 text-sm font-semibold sm:justify-start sm:gap-8 sm:text-base">
      <a className="tap-control py-3 underline-offset-4 hover:underline" href="#contact" onClick={scrollToSection}>
        Contact us
      </a>
      <a
        className="hero-link tap-control rounded-md bg-lagoon px-5 py-3 text-white hover:bg-ink"
        href="#availability"
        onClick={scrollToSection}
      >
        Check availability
      </a>
    </nav>
  );
}
