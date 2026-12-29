"use client";

import { X } from "lucide-react";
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

export function RoomList() {
  const [pointerEntry, setPointerEntry] = useState(false);

  return (
    <ul className="grid gap-5 sm:gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      {rooms.map((room) => (
        <li key={room.number}>
          <Dialog.Root>
            <Dialog.Trigger
              onClick={(event) => setPointerEntry(event.detail > 0)}
              aria-label={`View Room ${room.number} photos, ${room.name}, ${room.guests} guests, ${peso.format(room.nightlyRate)} per night`}
              className="room-photo tap-control group grid w-full cursor-zoom-in grid-cols-[38%_1fr] content-center gap-x-4 text-left sm:block"
            >
              <Image
                src={room.photos[0]}
                alt=""
                sizes="(min-width: 83rem) 14rem, (min-width: 64rem) 18vw, (min-width: 48rem) 30vw, (min-width: 40rem) 45vw, 35vw"
                className="row-span-3 aspect-square w-full self-center object-cover group-active:brightness-90 sm:aspect-[4/3]"
              />
              <span className="block self-end font-semibold underline-offset-4 group-hover:underline sm:mt-3 sm:text-lg">
                {room.name}
              </span>
              <span className="mt-0.5 block self-center text-sm text-muted-ink">
                Room {room.number} · {room.guests} guests
              </span>
              <span className="mt-2 block">{peso.format(room.nightlyRate)} / night</span>
            </Dialog.Trigger>
            <RoomGallery {...room} pointerEntry={pointerEntry} />
          </Dialog.Root>
        </li>
      ))}
    </ul>
  );
}
