import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import { useEffect, useState } from "react";
import type { CarouselApi } from "@/components/ui/carousel";

export const arrowClass =
  "carousel-arrow tap-control static size-11 cursor-pointer translate-x-0 translate-y-0 rounded-full bg-paper p-0 text-ink shadow-none hover:bg-paper hover:text-ink";

export const carouselOptions = {
  loop: true,
  breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
};

export function useCarouselSelection() {
  const [plugins] = useState(() => [WheelGesturesPlugin()]);
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!api) return;

    const viewport = api.rootNode();
    let shiftDirection = 0;
    let lastShiftTime = 0;

    // Browsers can report Shift+wheel on either axis. Handle it before
    // the wheel plugin so one burst advances just one slide.
    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) {
        event.stopImmediatePropagation();
        return;
      }
      if (!event.shiftKey) return;

      const direction = Math.sign(event.deltaX || event.deltaY);
      if (!direction) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (direction !== shiftDirection || event.timeStamp - lastShiftTime > 150) {
        if (direction > 0) api.scrollNext();
        else api.scrollPrev();
        shiftDirection = direction;
      }
      lastShiftTime = event.timeStamp;
    };

    function updateSelection(carousel: NonNullable<CarouselApi>) {
      setSelectedIndex(carousel.selectedScrollSnap());
    }

    function settleReducedSwipe(carousel: NonNullable<CarouselApi>) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        carousel.scrollTo(carousel.selectedScrollSnap(), true);
      }
    }

    updateSelection(api);
    viewport.addEventListener("wheel", handleWheel, { capture: true, passive: false });
    api.on("select", updateSelection).on("reInit", updateSelection);
    api.on("pointerUp", settleReducedSwipe);
    return () => {
      viewport.removeEventListener("wheel", handleWheel, true);
      api.off("pointerUp", settleReducedSwipe);
      api.off("select", updateSelection).off("reInit", updateSelection);
    };
  }, [api]);

  return { api, setApi, selectedIndex, plugins };
}
