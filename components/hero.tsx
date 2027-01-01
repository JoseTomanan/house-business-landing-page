"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useRef } from "react";
import { HeroCarousel } from "./hero-carousel";

export function Hero({ children }: { children: ReactNode }) {
  const heroRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current!;
    const header = headerRef.current!;
    let scrollDistance: number;
    let lastProgress = -1;

    function updateHeader() {
      const progress = Math.min(1, Math.max(0, window.scrollY / scrollDistance));
      if (progress === lastProgress) return;
      lastProgress = progress;

      header.style.setProperty("--header-offset", `${-100 * progress}%`);
    }

    function measure() {
      // Move one header height over the full distance it can stick.
      scrollDistance = Math.max(1, hero.offsetHeight - header.offsetHeight);
      updateHeader();
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    observer.observe(header);
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateHeader);
    };
  }, []);

  return (
    <div ref={heroRef} className="relative isolate overflow-clip bg-white">
      <header
        ref={headerRef}
        className="hero-header pointer-events-none motion-safe:sticky top-0 z-10"
      >
        <div className="page-shell flex items-center gap-3 py-3.5">
          <Image
            src="/house-with-garden.svg"
            alt=""
            width={36}
            height={36}
            className="size-8 shrink-0 sm:size-9"
          />
          <span className="font-semibold">Tomanan Transient House</span>
        </div>
      </header>
      <HeroCarousel />
      <div className="hero-caption pointer-events-none absolute inset-x-0 bottom-0 text-center text-white">
        {children}
      </div>
    </div>
  );
}
