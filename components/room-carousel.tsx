"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { ROOM_5_NIGHTLY_RATE, SHARED_NIGHTLY_RATE } from "@/constants";
import room1 from "@/app/room-photos/room-1.webp";
import room2 from "@/app/room-photos/room-2.webp";
import room3 from "@/app/room-photos/room-3.webp";
import room4 from "@/app/room-photos/room-4.webp";
import room5 from "@/app/room-photos/room-5.webp";

const rooms = [
  { number: 1, photo: room1, nightlyRate: SHARED_NIGHTLY_RATE },
  { number: 2, photo: room2, nightlyRate: SHARED_NIGHTLY_RATE },
  { number: 3, photo: room3, nightlyRate: SHARED_NIGHTLY_RATE },
  { number: 4, photo: room4, nightlyRate: SHARED_NIGHTLY_RATE },
  { number: 5, photo: room5, nightlyRate: ROOM_5_NIGHTLY_RATE },
];

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const arrowClass =
  "carousel-arrow tap-control static size-11 cursor-pointer translate-x-0 translate-y-0 rounded-full bg-paper p-0 text-ink shadow-none transition-none hover:bg-paper hover:text-ink";

const rotationDelay = 6500;

export function RoomCarousel({ children }: { children: ReactNode }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    if (!api) return;

    function updateSelection(carousel: NonNullable<CarouselApi>) {
      setSelectedIndex(carousel.selectedScrollSnap());
    }

    updateSelection(api);
    api.on("select", updateSelection).on("reInit", updateSelection);
    api.on("pointerDown", stopAutoplay);

    return () => {
      api.off("select", updateSelection).off("reInit", updateSelection);
      api.off("pointerDown", stopAutoplay);
    };
  }, [api]);

  useEffect(() => {
    if (!api || !autoplay) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const timer = window.setInterval(() => {
      if (document.hidden || motion.matches) return;
      if (hover.matches && carouselRef.current?.matches(":hover")) return;

      api.scrollNext();
    }, rotationDelay);

    return () => window.clearInterval(timer);
  }, [api, autoplay]);

  function stopAutoplay() {
    setAutoplay(false);
  }

  const selectedRoom = rooms[selectedIndex];

  return (
    <Carousel
      ref={carouselRef}
      aria-label="Browse rooms"
      className="min-w-0"
      opts={{ loop: true, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }}
      setApi={setApi}
      onFocusCapture={stopAutoplay}
    >
      <div className="group/rooms relative isolate overflow-hidden [--hero-inset:1rem] sm:[--hero-inset:1.75rem] lg:[--hero-inset:2.5rem]">
        <div className="absolute bottom-(--hero-inset) left-(--hero-inset) z-10 w-[calc(100%-9rem)] text-white sm:w-[60%]">
          {children}
        </div>
        <CarouselContent className="ml-0 touch-[pan-y_pinch-zoom]">
          {rooms.map(({ number, photo }, index) => (
            <CarouselItem
              key={number}
              aria-label={`Room ${number}`}
              aria-hidden={index !== selectedIndex}
              className="pl-0"
            >
              <div className="relative aspect-[2/3] bg-ink sm:aspect-[8/5] lg:aspect-[21/10]">
                <Image
                  src={photo}
                  alt={`Illustrative placeholder for Room ${number}`}
                  fill
                  preload={index === 0}
                  sizes="(min-width: 83rem) 74.7rem, (min-width: 40rem) 90vw, 100vw"
                  className="object-cover"
                  draggable={false}
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/60 via-30% to-transparent to-75%" />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="pointer-events-none absolute right-(--hero-inset) bottom-(--hero-inset) grid text-right text-white">
          {rooms.map(({ number, nightlyRate }, index) => (
            <div
              key={number}
              aria-hidden={index !== selectedIndex}
              className="col-start-1 row-start-1 opacity-100 aria-hidden:opacity-0 motion-safe:transition-opacity motion-safe:duration-180 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)] group-has-[.carousel-arrow:focus-visible]/rooms:transition-none"
            >
              <h2 className="font-display text-[1.75rem] leading-none sm:text-5xl">
                Room {number}
              </h2>
              <p className="mt-2 inline-flex items-baseline gap-1 rounded-full bg-paper px-2.5 py-1 text-xs whitespace-nowrap text-ink sm:px-3 sm:py-1.5 sm:text-sm">
                <span className="text-sm font-semibold tabular-nums sm:text-base">{peso.format(nightlyRate)}</span>
                {" / night"}
              </p>
            </div>
          ))}
        </div>
        <div className="absolute top-3 right-[max(0.75rem,env(safe-area-inset-right,0px))] flex gap-2 sm:top-5 sm:right-5 lg:top-6 lg:right-6" onClick={stopAutoplay}>
          <CarouselPrevious className={arrowClass} aria-label="Previous room" />
          <CarouselNext className={arrowClass} aria-label="Next room" />
        </div>
      </div>

      <p role="status" aria-live={autoplay ? "off" : "polite"} className="sr-only">
        Room {selectedRoom.number} of {rooms.length}, {peso.format(selectedRoom.nightlyRate)} per night
      </p>
    </Carousel>
  );
}
