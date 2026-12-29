"use client";

import { ArrowDown, MessageCircle } from "lucide-react";
import type { MouseEvent } from "react";
import { loadAvailabilityDialog } from "./load-availability-dialog";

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
    <div className="mt-2 flex justify-center gap-2 sm:gap-3">
      <a
        className="inline-flex shrink-0 items-center justify-center whitespace-nowrap hero-link tap-control bg-tide text-ink hover:bg-white"
        href="#availability"
        onPointerEnter={loadAvailabilityDialog}
        onFocus={loadAvailabilityDialog}
        onClick={scrollToSection}
      >
        Check availability
        <ArrowDown className="size-4 sm:size-5" aria-hidden="true" />
      </a>
      <a
        className="inline-flex shrink-0 items-center justify-center whitespace-nowrap hero-link tap-control border border-white/75 bg-ink/60 hover:bg-ink"
        href="#contact"
        onClick={scrollToSection}
      >
        <MessageCircle className="size-4 sm:size-5" aria-hidden="true" />
        Contact us
      </a>
    </div>
  );
}
