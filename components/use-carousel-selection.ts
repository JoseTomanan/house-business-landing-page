import { useEffect, useState } from "react";
import type { CarouselApi } from "@/components/ui/carousel";

export const arrowClass =
  "carousel-arrow tap-control static size-11 cursor-pointer translate-x-0 translate-y-0 rounded-full bg-paper p-0 text-ink shadow-none hover:bg-paper hover:text-ink";

export const carouselOptions = {
  loop: true,
  breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
};

export function useCarouselSelection() {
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
