"use client";

import { Expand, Users } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  ROOM_1_NIGHTLY_RATE,
  ROOM_2_NIGHTLY_RATE,
  ROOM_3_NIGHTLY_RATE,
  ROOM_4_NIGHTLY_RATE,
  ROOM_5_NIGHTLY_RATE,
} from "@/constants";
import { arrowClass, carouselOptions, useCarouselSelection } from "./use-carousel-selection";
import { getRoomPhotos } from "@/lib/room-photos";

const loadRoomGallery = () => import("./room-gallery");
const RoomGallery = dynamic(loadRoomGallery);

const images = import.meta.glob<StaticImageData>("../app/room-photos/room-*.webp", {
  eager: true,
  import: "default",
});

const rooms = [
  { number: 1, name: "Terrace Room", guests: "1–2", nightlyRate: ROOM_1_NIGHTLY_RATE },
  { number: 2, name: "Intimacy Room", guests: "1–2", nightlyRate: ROOM_2_NIGHTLY_RATE },
  { number: 3, name: "Super Private Room", guests: "1–2", nightlyRate: ROOM_3_NIGHTLY_RATE },
  { number: 4, name: "French Room", guests: "1–3", nightlyRate: ROOM_4_NIGHTLY_RATE },
  { number: 5, name: "Family Room", guests: "5–10", nightlyRate: ROOM_5_NIGHTLY_RATE },
].map((room) => ({
  ...room,
  photos: getRoomPhotos(images, room.number),
}));

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function RoomCarousel() {
  const { setApi, selectedIndex } = useCarouselSelection();
  const [gallery, setGallery] = useState<{
    room: (typeof rooms)[number];
    pointerEntry: boolean;
    trigger: HTMLButtonElement;
  } | null>(null);
  const selectedRoom = rooms[selectedIndex];

  return (
    <Carousel
      aria-label="Browse rooms"
      className="min-w-0"
      opts={carouselOptions}
      setApi={setApi}
    >
      <div className="relative isolate overflow-hidden rounded-2xl">
        <CarouselContent className="ml-0 touch-[pan-y_pinch-zoom]">
          {rooms.map((room, index) => (
            <CarouselItem
              key={room.number}
              aria-label={`Room ${room.number}`}
              aria-hidden={index !== selectedIndex}
              className="pl-0"
            >
              <button
                type="button"
                aria-haspopup="dialog"
                onPointerEnter={loadRoomGallery}
                onFocus={loadRoomGallery}
                onClick={(event) => setGallery({ room, pointerEntry: event.detail > 0, trigger: event.currentTarget })}
                aria-label={`View Room ${room.number} photos`}
                tabIndex={index === selectedIndex ? 0 : -1}
                className="room-photo tap-control relative block aspect-square w-full cursor-zoom-in bg-ink active:brightness-90 md:aspect-[4/3]"
              >
                <Image
                  src={room.photos[0]}
                  alt=""
                  fill
                  sizes="(min-width: 83rem) 48rem, (min-width: 48rem) 60vw, 90vw"
                  className="object-cover"
                  draggable={false}
                />
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 to-transparent to-[min(100%,14rem)]" />
                <Expand aria-hidden="true" className="absolute top-4 left-4 size-5 text-white drop-shadow-md sm:top-6 sm:left-6" />
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="pointer-events-none absolute inset-x-4 bottom-4 grid text-white sm:inset-x-6 sm:bottom-6">
          {rooms.map(({ number, name, guests, nightlyRate }, index) => (
            <div
              key={number}
              aria-hidden={index !== selectedIndex}
              className="col-start-1 row-start-1 flex items-end justify-between gap-2 opacity-100 aria-hidden:opacity-0"
            >
              <div className="text-shadow-md text-shadow-black/75">
                <h3 className="font-display text-2xl leading-none sm:text-4xl">
                  Room {number}
                </h3>
                <p className="mt-1 text-sm font-medium sm:text-lg">{name}</p>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium sm:text-base">
                  <Users aria-hidden="true" className="size-4 sm:size-5" />
                  {guests} guests
                </p>
              </div>
              <p className="inline-flex items-baseline gap-1 rounded-full bg-paper px-2.5 py-1 text-xs whitespace-nowrap text-ink sm:px-3 sm:py-1.5 sm:text-sm">
                <span className="text-sm font-semibold tabular-nums sm:text-base">{peso.format(nightlyRate)}</span>
                {" / night"}
              </p>
            </div>
          ))}
        </div>
        <div className="absolute top-3 right-3 flex gap-2 sm:top-5 sm:right-5 lg:top-6 lg:right-6">
          <CarouselPrevious className={arrowClass} aria-label="Previous room" />
          <CarouselNext className={arrowClass} aria-label="Next room" />
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        Room {selectedRoom.number} of {rooms.length}, {selectedRoom.name}, {selectedRoom.guests} guests, {peso.format(selectedRoom.nightlyRate)} per night
      </p>
      {gallery && (
        <RoomGallery
          {...gallery.room}
          pointerEntry={gallery.pointerEntry}
          onDismiss={() => {
            setGallery(null);
            gallery.trigger.focus();
          }}
        />
      )}
    </Carousel>
  );
}
