import { X } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { Dialog } from "radix-ui";
import { useRef } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { arrowClass, carouselOptions, useCarouselSelection } from "./use-carousel-selection";

type GalleryProps = {
  number: number;
  photos: StaticImageData[];
  pointerEntry: boolean;
  onDismiss: () => void;
};

export default function RoomGallery({ number, photos, pointerEntry, onDismiss }: GalleryProps) {
  const { setApi, selectedIndex, plugins } = useCarouselSelection();
  const closeRef = useRef<HTMLButtonElement>(null);
  const entry = pointerEntry ? "dialog-entry" : "";

  return (
    <Dialog.Root defaultOpen>
      <Dialog.Portal>
        <Dialog.Overlay className={`${entry} fixed inset-0 z-50 bg-black/90`} />
        <Dialog.Content
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onDismiss();
          }}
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
            plugins={plugins}
            setApi={setApi}
            className="grid h-full max-h-[60rem] grid-rows-[auto_minmax(0,1fr)_auto]"
          >
            <div className="flex items-center justify-between py-2">
              <Dialog.Title className="font-display text-2xl sm:text-3xl">Room {number}</Dialog.Title>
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
    </Dialog.Root>
  );
}
