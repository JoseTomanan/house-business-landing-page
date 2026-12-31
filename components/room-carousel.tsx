"use client";

import { Images, Users } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import {
  ROOM_1_NIGHTLY_RATE,
  ROOM_2_NIGHTLY_RATE,
  ROOM_3_NIGHTLY_RATE,
  ROOM_4_NIGHTLY_RATE,
  ROOM_5_NIGHTLY_RATE,
} from "@/constants";
import { carouselOptions, useCarouselSelection } from "./use-carousel-selection";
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
  const { api, setApi, selectedIndex, plugins } = useCarouselSelection();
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
      plugins={plugins}
      setApi={setApi}
    >
      <div className="room-browser relative isolate overflow-hidden rounded-2xl">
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
                aria-label={`View Room ${room.number} photos, ${room.name}`}
                tabIndex={index === selectedIndex ? 0 : -1}
                className="room-photo tap-control relative block h-[clamp(24rem,110vw,32rem)] w-full cursor-zoom-in bg-ink active:brightness-90 md:h-[28rem] lg:aspect-video lg:h-auto"
              >
                <Image
                  src={room.photos[0]}
                  alt=""
                  fill
                  sizes="(min-width: 83rem) 74rem, 90vw"
                  className="object-cover"
                  draggable={false}
                />
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
        <span
          aria-hidden="true"
          className="room-gallery-icon pointer-events-none absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-ink/75 text-white sm:top-5 sm:right-5"
        >
          <Images className="size-5" />
        </span>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-5 bg-linear-to-t from-black/70 via-black/40 to-transparent px-4 pt-24 pb-5 text-white sm:px-7 sm:pb-6 lg:flex-row lg:items-end lg:justify-between lg:from-black/85 lg:via-black/55">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 max-[360px]:-mx-1 lg:flex-col">
            <h3 className="font-display text-[clamp(1.125rem,6vw,2rem)] leading-none text-shadow-[0_1px_4px_rgb(0_0_0/45%)] max-[360px]:text-lg/none sm:text-4xl">
              {selectedRoom.name}
            </h3>
            <div className="flex items-center gap-2 text-xs whitespace-nowrap sm:gap-4 sm:text-sm">
              <p className="flex items-center gap-1 sm:gap-1.5">
                <Users aria-hidden="true" className="size-4" />
                <span>
                  {selectedRoom.guests}<span className="sr-only sm:not-sr-only"> guests</span>
                </span>
              </p>
              <p className="border-l border-white/50 pl-2 sm:pl-4">
                <span className="text-sm font-semibold sm:text-base">{peso.format(selectedRoom.nightlyRate)}</span>
                <span className="sm:ml-1">/night</span>
              </p>
            </div>
          </div>
          <div className="pointer-events-auto grid w-full max-w-[28rem] grid-cols-5 gap-2.5 self-center sm:gap-3 lg:self-end">
            {rooms.map((room, index) => (
              <button
                key={room.number}
                type="button"
                aria-label={`Show Room ${room.number}, ${room.name}`}
                aria-pressed={index === selectedIndex}
                onClick={(event) => api?.scrollTo(index, event.detail === 0)}
                className="room-choice relative h-9 cursor-pointer rounded-lg outline-offset-2 outline-white max-sm:after:absolute max-sm:after:-inset-y-1 max-sm:after:inset-x-0 aria-pressed:outline-2 focus-visible:ring-2 focus-visible:ring-ink sm:h-11 sm:outline-offset-3 lg:h-14"
              >
                <Image src={room.photos[0]} alt="" fill sizes="80px" className="rounded-lg object-cover" />
              </button>
            ))}
          </div>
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
