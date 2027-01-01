"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import house from "@/app/hero/house.webp";
import courtyard from "@/app/hero/house2.webp";
import roofDeck from "@/app/hero/roof-deck.webp";

const photos = [
  { src: house, alt: "Street view of the two-storey house and its balcony" },
  { src: courtyard, alt: "The house and driveway framed by a flowering tree" },
  { src: roofDeck, alt: "Covered roof deck with dining tables overlooking the trees" },
];

const loopDuration = photos.length * 35;

export function HeroCarousel() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      aria-label="House photos"
      aria-roledescription="carousel"
      className="hero-carousel relative flex justify-center overflow-hidden"
      data-paused={paused || undefined}
    >
      {/* Center the first photo, with a complete loop on either side. */}
      <div
        className="h-(--hero-height) min-w-0 shrink-0"
        style={{
          aspectRatio: `${house.width} / ${house.height}`,
          "--loop-duration": `${loopDuration}s`,
        } as React.CSSProperties}
      >
        <div className="hero-track flex w-max touch-[pan-y_pinch-zoom]">
          {[-1, 0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy !== 0} className="flex">
              {photos.map(({ src, alt }) => (
                <div key={src.src} className="relative mx-0.5 h-(--hero-height)">
                  <Image
                    src={src}
                    alt={alt}
                    sizes={`${Math.ceil(100 * 5 / 6 * src.width / src.height)}svh`}
                    preload={copy === 0 && src === house}
                    fetchPriority={copy === 0 && src === house ? "high" : "auto"}
                    loading={copy === 0 && src === house ? undefined : "lazy"}
                    draggable={false}
                    style={{ aspectRatio: `${src.width} / ${src.height}` }}
                    className="h-full w-auto max-w-none"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="tap-control absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full photo-control hover:bg-ink active:bg-ink text-white focus-visible:outline-white motion-reduce:hidden sm:top-5 sm:right-5"
        aria-label={paused ? "Resume house photos" : "Pause house photos"}
        onClick={() => setPaused((current) => !current)}
      >
        {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
      </button>
    </section>
  );
}
