"use client";

import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import house from "@/app/hero/house.webp";
import courtyard from "@/app/hero/house2.webp";
import roofDeck from "@/app/hero/roof-deck.webp";
import { Button } from "@/components/ui/button";

const photos = [
  { src: house, alt: "Street view of the two-storey house and its balcony" },
  { src: courtyard, alt: "The house and driveway framed by a flowering tree" },
  { src: roofDeck, alt: "Covered roof deck with dining tables overlooking the trees" },
];

const control = "hero-control tap-control size-11 rounded-full text-white hover:text-white";

export function HeroCarousel() {
  const viewport = useRef<HTMLElement>(null);
  const slider = useRef<Slider>(null);
  const dragStart = useRef<number | null>(null);
  const [initialSlide, setInitialSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [slideDuration, setSlideDuration] = useState(30000);
  const playing = !paused && !reducedMotion;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(width < 40rem)");
    const update = () => {
      setReducedMotion(motion.matches);
      setSlideDuration(narrow.matches ? 22000 : 30000);
    };
    update();
    motion.addEventListener("change", update);
    narrow.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      narrow.removeEventListener("change", update);
    };
  }, []);

  // Slick marks the destination as current as soon as a long transition starts.
  // Use the photo occupying most of the viewport when switching to manual control.
  function pause(offset = 0) {
    const list = slider.current?.innerSlider?.list;
    if (playing && list && viewport.current) {
      const { left, width } = viewport.current.getBoundingClientRect();
      const slides = list.querySelectorAll<HTMLElement>(".slick-slide");
      const visible = Array.from(slides).find((slide) => {
        const bounds = slide.getBoundingClientRect();
        return bounds.left <= left + width / 2 && bounds.right > left + width / 2;
      });
      const index = Number(visible?.dataset.index ?? 0);
      setInitialSlide((index + offset + photos.length) % photos.length);
    }
    setPaused(true);
  }

  return (
    <section ref={viewport} aria-label="House photos" aria-roledescription="carousel" className="relative overflow-hidden">
      <div
        className={`w-[180%] sm:w-full ${playing ? "" : "max-sm:-ml-[40%]"}`}
        onPointerDown={(event) => {
          if (!playing || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          dragStart.current = event.clientX;
        }}
        onPointerCancel={() => {
          dragStart.current = null;
        }}
        onPointerUp={(event) => {
          if (!event.isPrimary || dragStart.current === null) return;
          const distance = event.clientX - dragStart.current;
          dragStart.current = null;
          if (Math.abs(distance) > 40) pause(distance < 0 ? 1 : -1);
        }}
      >
        <Slider
          key={playing ? "auto" : "manual"}
          initialSlide={initialSlide}
          ref={slider}
          className="hero-slider"
          arrows={false}
          infinite
          autoplay={playing}
          autoplaySpeed={200}
          speed={reducedMotion ? 0 : playing ? slideDuration : 400}
          cssEase={playing ? "linear" : "ease-out"}
          pauseOnHover={false}
          swipe={!playing}
          draggable={!playing}
        >
          {photos.map(({ src, alt }, index) => (
            <div key={src.src}>
              <div className="relative h-[clamp(29rem,62svh,38rem)] border-x-8 border-paper sm:h-[clamp(23rem,42vw,46rem)] sm:border-x-0">
                <Image
                  src={src}
                  alt={alt}
                  fill
                  sizes="(max-width: 639px) 180vw, 100vw"
                  preload={index === 0}
                  loading={index === 0 ? undefined : "eager"}
                  draggable={false}
                  className="object-cover"
                />
              </div>
            </div>
          ))}
        </Slider>
      </div>
      <div className="page-shell absolute inset-x-0 top-3 z-10 flex justify-end sm:top-5">
        <div className="flex rounded-full bg-ink/60">
          <Button
            variant="ghost"
            className={control}
            aria-label="Previous slide"
            onClick={() => playing ? pause(-1) : slider.current?.slickPrev()}
          >
            <ArrowLeft />
          </Button>
          <Button
            variant="ghost"
            className={`${control} motion-reduce:hidden`}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            onClick={() => {
              if (playing) pause();
              else {
                const list = slider.current?.innerSlider?.list;
                const current = list?.querySelector<HTMLElement>(".slick-current");
                setInitialSlide(Number(current?.dataset.index ?? 0));
                setPaused(false);
              }
            }}
          >
            {paused ? <Play /> : <Pause />}
          </Button>
          <Button
            variant="ghost"
            className={control}
            aria-label="Next slide"
            onClick={() => playing ? pause(1) : slider.current?.slickNext()}
          >
            <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
