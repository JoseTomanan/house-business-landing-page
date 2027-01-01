"use client";

import type { ReactNode } from "react";

function matchOverscrollColor(footer: HTMLElement | null) {
  if (!footer) return;

  const root = document.documentElement;
  const observer = new IntersectionObserver(([entry]) => {
    root.toggleAttribute("data-footer-visible", entry.isIntersecting);
  });
  observer.observe(footer);

  return () => {
    observer.disconnect();
    root.removeAttribute("data-footer-visible");
  };
}

export function ContactFooter({ children }: { children: ReactNode }) {
  return (
    <footer ref={matchOverscrollColor} id="contact" tabIndex={-1} className="bg-deep-lagoon text-paper" aria-labelledby="contact-heading">
      {children}
    </footer>
  );
}
