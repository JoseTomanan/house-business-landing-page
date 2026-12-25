"use client";

import { MessageCircle } from "lucide-react";
import type { MouseEvent } from "react";
import { Button } from "@/components/ui/button";

function scrollToContact(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.detail === 0 ||
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const { hash } = event.currentTarget;
  const footer = document.querySelector<HTMLElement>(hash);
  if (!footer) return;

  event.preventDefault();
  if (window.location.hash !== hash) {
    window.history.pushState(null, "", hash);
  }
  footer.focus({ preventScroll: true });
  footer.scrollIntoView({ behavior: "smooth" });
}

export function ContactButton() {
  return (
    <Button asChild className="hero-link tap-control border border-white/75 bg-ink/60 hover:bg-ink">
      <a href="#contact" onClick={scrollToContact}>
        <MessageCircle className="size-4 sm:size-5" aria-hidden="true" />
        Contact us
      </a>
    </Button>
  );
}
