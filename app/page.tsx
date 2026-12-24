import { ArrowDown, House, MapPin } from "lucide-react";
import Image from "next/image";
import { AvailabilityCalendar } from "@/components/availability-calendar";
import { RoomCarousel } from "@/components/room-carousel";
import house from "./hero/house.webp";
import roofDeck from "./hero/roof-deck.webp";

export default function Home() {
  return (
    <div className="page-shell">
      <header className="flex items-center gap-3 border-b border-line py-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tide text-lagoon sm:size-9">
          <House size={18} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold tracking-wide">Tomanan Transient House</span>
      </header>

      <main>
        <div className="hero-frame grid gap-1 bg-paper sm:mt-5 sm:grid-cols-[4fr_3fr] sm:grid-rows-1 sm:gap-2">
          <div className="relative isolate aspect-video overflow-hidden bg-ink sm:rounded-l-2xl">
            <Image
              src={house}
              alt="Street view of the two-storey house and its balcony"
              fill
              preload
              sizes="(min-width: 83rem) 42.7rem, (min-width: 40rem) 52vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 flex flex-col justify-end gap-2 bg-linear-to-t from-black/45 to-transparent to-65% pr-(--page-gutter-right) pb-4 pl-(--page-gutter-left) text-white [text-shadow:0_1px_4px_rgb(0_0_0/0.85),0_2px_12px_rgb(0_0_0/0.55)] sm:gap-3 sm:p-[2.5vw] lg:p-8">
              <h1 className="font-display text-[clamp(2rem,9vw,4rem)] leading-none tracking-[-0.015em] sm:text-[clamp(2.25rem,4.8vw,4.5rem)]">
                Tomanan <span className="block">Transient House</span>
              </h1>
              <p className="flex items-center gap-2 text-xs font-semibold lg:text-sm">
                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                Sta Barbara, Pangasinan, Philippines
              </p>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-tide sm:aspect-auto sm:rounded-r-2xl">
            <Image
              src={roofDeck}
              alt="Covered roof deck with dining tables overlooking the trees"
              fill
              loading="eager"
              sizes="(min-width: 83rem) 32rem, (min-width: 40rem) 39vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <section aria-labelledby="rooms-heading" className="grid items-center gap-5 py-6 sm:gap-8 sm:py-8 md:grid-cols-[1fr_2fr] lg:gap-12 lg:py-10">
          <div className="grid items-center gap-5 sm:grid-cols-[1fr_auto] md:grid-cols-1 md:gap-6">
            <div>
              <h2 id="rooms-heading" className="font-display text-4xl sm:text-5xl">Rooms</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-ink sm:text-base">
                Browse five rooms for short stays and compare nightly rates.
              </p>
            </div>
            <a
              href="#availability"
              className="availability-link tap-control inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-full bg-lagoon px-4 py-4 text-base font-semibold text-white sm:w-fit lg:gap-3 lg:px-8 lg:text-lg"
            >
              Check availability
              <ArrowDown className="size-5" aria-hidden="true" />
            </a>
          </div>
          <div>
            <RoomCarousel />
            <p className="mt-3 text-sm text-muted-ink">Placeholder room photos and nightly rates.</p>
          </div>
        </section>

        <section
          id="availability"
          aria-labelledby="availability-heading"
          tabIndex={-1}
          className="mx-auto mb-8 max-w-6xl scroll-mt-4 rounded-2xl bg-tide px-4 py-6 sm:mb-12 sm:px-8 sm:py-8"
        >
          <h2 id="availability-heading" className="font-display text-4xl sm:text-5xl">
            Availability
          </h2>
          <AvailabilityCalendar />
          <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-muted-ink">
            Each date is the night that starts that day. Check in from 2 p.m. and check out by noon,
            local time.
          </p>
        </section>
      </main>
    </div>
  );
}
