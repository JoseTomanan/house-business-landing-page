"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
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
  const [finished, setFinished] = useState(false);

  return (
    <section
      aria-label="House photos"
      aria-roledescription="carousel"
      className="hero-carousel relative flex justify-center overflow-hidden"
      data-paused={paused || undefined}
      data-finished={finished || undefined}
    >
      <div
        className="h-(--hero-height) w-full"
        onAnimationEnd={(event) => {
          if (event.animationName === "hero-scroll") setFinished(true);
        }}
        style={{ "--loop-duration": `${loopDuration}s` } as React.CSSProperties}
      >
        <Slider
          className="hero-slider"
          arrows={false}
          accessibility={false}
          swipe={false}
          draggable={false}
          variableWidth
          centerMode
          centerPadding="0px"
          infinite
        >
          {photos.map(({ src, alt }) => (
            // Slick needs a numeric initial width. CSS sizes the slide to its image.
            <div key={src.src} style={{ width: 0 }}>
              <div className="hero-photo relative mx-1 h-(--hero-height)">
                <Image
                  src={src}
                  alt={alt}
                  sizes={`${Math.ceil(100 * 5 / 6 * src.width / src.height)}svh`}
                  preload={src === house}
                  loading={src === house ? undefined : "eager"}
                  draggable={false}
                  style={{ aspectRatio: `${src.width} / ${src.height}` }}
                  className="h-full w-auto max-w-none"
                />
              </div>
            </div>
          ))}
        </Slider>
      </div>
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
    </section>
  );
}
