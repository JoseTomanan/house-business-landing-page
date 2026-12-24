import { ArrowDown, House, MapPin, MessageCircle } from "lucide-react";
import Image from "next/image";
import { AvailabilityCalendar } from "@/components/availability-calendar";
import { RoomCarousel } from "@/components/room-carousel";
import { MESSENGER_URL } from "@/constants";
import house from "./hero/house.webp";
import roofDeck from "./hero/roof-deck.webp";

export default function Home() {
  return (
    <>
      <header className="page-shell flex items-center gap-3 py-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tide text-lagoon sm:size-9">
          <House size={18} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold tracking-wide">Tomanan Transient House</span>
      </header>

      <main>
        <div className="@container grid bg-paper sm:h-[36vw] sm:grid-cols-[4fr_3fr] sm:gap-1">
          <div className="relative bg-ink">
            <Image
              src={house}
              alt="Street view of the two-storey house and its balcony"
              preload
              sizes="(min-width: 40rem) 57.15vw, 100vw"
              className="h-auto w-full object-cover sm:absolute sm:inset-0 sm:h-full"
            />
            <div className="hero-caption flex flex-col gap-2 text-white sm:gap-3">
              <h1 className="font-display text-[clamp(2rem,9vw,4rem)] leading-none tracking-[-0.015em] sm:text-[min(5.25vw,4.75rem)]">
                Tomanan Transient House
              </h1>
              <p className="flex items-center gap-2 text-xs font-semibold lg:text-sm">
                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                Sta Barbara, Pangasinan, Philippines
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                <a href="#availability" className="hero-link tap-control bg-tide text-ink hover:bg-white">
                  Check availability
                  <ArrowDown className="size-5" aria-hidden="true" />
                </a>
                <a
                  href={MESSENGER_URL}
                  className="hero-link tap-control border border-white/75 bg-ink/60 hover:bg-ink"
                >
                  <MessageCircle className="size-5" aria-hidden="true" />
                  Contact us
                </a>
              </div>
            </div>
          </div>
          <div className="relative aspect-[4/3] bg-tide sm:aspect-auto">
            <Image
              src={roofDeck}
              alt="Covered roof deck with dining tables overlooking the trees"
              fill
              loading="eager"
              sizes="(min-width: 40rem) 42.86vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="page-shell">
          <section aria-labelledby="rooms-heading" className="grid items-center gap-5 py-6 sm:gap-8 sm:py-8 md:grid-cols-[1fr_2fr] lg:gap-12 lg:py-10">
            <div>
              <h2 id="rooms-heading" className="font-display text-4xl sm:text-5xl">Rooms</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-ink sm:text-base">
                Browse five rooms for short stays and compare nightly rates.
              </p>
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
        </div>
      </main>
    </>
  );
}
