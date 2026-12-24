"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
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
  "carousel-arrow tap-control static size-11 cursor-pointer translate-x-0 translate-y-0 rounded-full border-line bg-transparent p-0 text-ink shadow-none transition-none hover:bg-transparent disabled:opacity-40";

export function RoomCarousel() {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!api) return;

    function updateSelection(carousel: NonNullable<CarouselApi>) {
      setSelectedIndex(carousel.selectedScrollSnap());
    }

    updateSelection(api);
    api.on("select", updateSelection).on("reInit", updateSelection);

    return () => {
      api.off("select", updateSelection).off("reInit", updateSelection);
    };
  }, [api]);

  const selectedRoom = rooms[selectedIndex];

  return (
    <Carousel
      aria-label="Browse rooms"
      className="min-w-0"
      opts={{ breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }}
      setApi={setApi}
    >
      <CarouselContent className="ml-0 touch-[pan-y_pinch-zoom]">
        {rooms.map(({ number, photo, nightlyRate }, index) => (
          <CarouselItem
            key={number}
            aria-label={`Room ${number}`}
            aria-hidden={index !== selectedIndex}
            className="pl-0"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-tide sm:aspect-[3/2]">
              <Image
                src={photo}
                alt={`Illustrative placeholder for Room ${number}`}
                fill
                preload={index === 0}
                sizes="(min-width: 83rem) 680px, (min-width: 64rem) 55vw, 90vw"
                className="object-cover"
                draggable={false}
              />
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-4 pb-3">
              <h2 className="font-display text-4xl leading-none sm:text-[2.75rem]">Room {number}</h2>
              <p className="text-base text-muted-ink">
                <span className="text-xl font-semibold tabular-nums text-ink">{peso.format(nightlyRate)}</span>
                {" / night"}
              </p>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <p role="status" className="sr-only">
        Room {selectedRoom.number} of {rooms.length}, {peso.format(selectedRoom.nightlyRate)} per night
      </p>
      <div className="flex flex-wrap items-center justify-between gap-1 border-t border-line pt-3">
        <div className="flex flex-wrap gap-0.5 sm:gap-1.5" role="group" aria-label="Jump to a room">
          {rooms.map(({ number }, index) => (
            <button
              key={number}
              type="button"
              aria-label={`Go to Room ${number}`}
              aria-current={index === selectedIndex}
              onClick={() => api?.scrollTo(index)}
              className="room-picker tap-control grid size-11 cursor-pointer place-items-center rounded-full text-sm font-semibold text-muted-ink aria-[current=true]:bg-lagoon aria-[current=true]:text-white"
            >
              {number}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <CarouselPrevious className={arrowClass} />
          <CarouselNext className={arrowClass} />
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-ink">Placeholder photos and nightly rates.</p>
    </Carousel>
  );
}
