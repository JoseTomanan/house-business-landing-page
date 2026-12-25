"use client";

import { Expand, Users, X } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  ROOM_1_NIGHTLY_RATE,
  ROOM_2_NIGHTLY_RATE,
  ROOM_3_NIGHTLY_RATE,
  ROOM_4_NIGHTLY_RATE,
  ROOM_5_NIGHTLY_RATE,
} from "@/constants";
import { getRoomPhotos } from "@/lib/room-photos";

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

const arrowClass =
  "carousel-arrow tap-control static size-11 cursor-pointer translate-x-0 translate-y-0 rounded-full bg-paper p-0 text-ink shadow-none hover:bg-paper hover:text-ink";

const carouselOptions = {
  loop: true,
  breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
};

function useCarouselSelection() {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!api) return;

    function updateSelection(carousel: NonNullable<CarouselApi>) {
      setSelectedIndex(carousel.selectedScrollSnap());
    }

    function settleReducedSwipe(carousel: NonNullable<CarouselApi>) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        carousel.scrollTo(carousel.selectedScrollSnap(), true);
      }
    }

    updateSelection(api);
    api.on("select", updateSelection).on("reInit", updateSelection);
    api.on("pointerUp", settleReducedSwipe);
    return () => {
      api.off("pointerUp", settleReducedSwipe);
      api.off("select", updateSelection).off("reInit", updateSelection);
    };
  }, [api]);

  return { api, setApi, selectedIndex };
}

function RoomGallery({ number, photos, pointerEntry }: (typeof rooms)[number] & { pointerEntry: boolean }) {
  const { setApi, selectedIndex } = useCarouselSelection();
  const closeRef = useRef<HTMLButtonElement>(null);
  const entry = pointerEntry ? "dialog-entry" : "";

  return (
    <Dialog.Portal>
      <Dialog.Overlay className={`${entry} fixed inset-0 z-50 bg-black/90`} />
      <Dialog.Content
        aria-describedby={undefined}
        onClick={(event) => {
          if (event.target instanceof Element && !event.target.closest("img, button")) {
            closeRef.current?.click();
          }
        }}
        className={`${entry} room-gallery fixed inset-x-0 top-0 z-50 mx-auto flex h-dvh max-w-6xl flex-col justify-center text-white`}
      >
        <Carousel
          aria-label={`Room ${number} photos`}
          opts={carouselOptions}
          setApi={setApi}
          className="grid h-full max-h-[60rem] grid-rows-[auto_minmax(0,1fr)_auto]"
        >
          <div className="flex items-center justify-between py-2">
            <Dialog.Title className="font-display text-3xl">Room {number}</Dialog.Title>
            <Dialog.Close ref={closeRef} aria-label="Close photos" className={`${arrowClass} grid place-items-center`}>
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <CarouselContent className="ml-0 h-full touch-[pan-y_pinch-zoom]">
            {photos.map((photo, index) => (
              <CarouselItem
                key={photo.src}
                aria-hidden={index !== selectedIndex}
                className="grid place-items-center pl-0 [container-type:size]"
              >
                <Image
                  src={photo}
                  alt={`Room ${number}, photo ${index + 1} of ${photos.length}`}
                  sizes="(min-width: 72rem) 70rem, 100vw"
                  className="h-auto"
                  style={{ width: `min(100%, ${100 * photo.width / photo.height}cqh)` }}
                  draggable={false}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          {photos.length > 1 && (
            <div className="flex items-center justify-center gap-6 py-2">
              <CarouselPrevious className={arrowClass} aria-label="Previous photo" />
              <span role="status" className="text-sm tabular-nums">{selectedIndex + 1} / {photos.length}</span>
              <CarouselNext className={arrowClass} aria-label="Next photo" />
            </div>
          )}
        </Carousel>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

export function RoomCarousel() {
  const { setApi, selectedIndex } = useCarouselSelection();
  const [pointerEntry, setPointerEntry] = useState(false);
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
              <Dialog.Root>
                <Dialog.Trigger
                  onClick={(event) => setPointerEntry(event.detail > 0)}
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
                </Dialog.Trigger>
                <RoomGallery {...room} pointerEntry={pointerEntry} />
              </Dialog.Root>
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
    </Carousel>
  );
}
