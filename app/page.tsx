import { ArrowDown, House, MapPin } from "lucide-react";
import { connection } from "next/server";
import { AvailabilityCalendar } from "@/components/availability-calendar";
import { RoomCarousel } from "@/components/room-carousel";
import { getAvailabilityWindow, getSampleAvailability } from "@/lib/availability";

export default async function Home() {
  await connection();
  const { nights, ...availabilityWindow } = getAvailabilityWindow(new Date());

  return (
    <div className="page-shell">
      <header className="flex items-center gap-3 border-b border-line py-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tide text-lagoon sm:size-9">
          <House size={18} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold tracking-wide">Tomanan Transient House</span>
      </header>

      <main>
        <div className="py-5 sm:py-8 lg:py-10">
          <div className="hero-frame">
            <RoomCarousel>
              <h1 className="font-display text-[clamp(2rem,9vw,3.25rem)] leading-[0.92] tracking-[-0.015em] sm:text-[clamp(3.25rem,6.5vw,6rem)]">
                Tomanan <span className="block">Transient House</span>
              </h1>
            </RoomCarousel>
          </div>
          <p className="mt-3 text-sm text-muted-ink">Placeholder photos and nightly rates.</p>

          <div className="mt-5 grid items-center gap-5 sm:mt-6 sm:grid-cols-[1fr_auto] sm:gap-8">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-muted-ink sm:text-base">
                <MapPin className="size-4 shrink-0 text-lagoon" aria-hidden="true" />
                Sta Barbara, Pangasinan, Philippines
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-ink sm:text-base">
                Browse five rooms for short stays and compare nightly rates.
              </p>
            </div>
            <a
              href="#availability"
              className="availability-link tap-control inline-flex min-h-16 w-full items-center justify-center gap-3 rounded-full bg-lagoon px-6 py-4 text-lg font-semibold text-white sm:w-fit sm:px-8"
            >
              Check availability
              <ArrowDown className="size-5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <section
          id="availability"
          aria-labelledby="availability-heading"
          tabIndex={-1}
          className="mx-auto mb-8 max-w-6xl scroll-mt-4 rounded-2xl bg-tide px-4 py-6 sm:mb-12 sm:px-8 sm:py-8"
        >
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 id="availability-heading" className="font-display text-4xl sm:text-5xl">
              Availability
            </h2>
            <p className="text-sm font-semibold text-lagoon">Sample availability</p>
          </div>
          <AvailabilityCalendar
            window={availabilityWindow}
            availability={getSampleAvailability(nights)}
          />
          <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-muted-ink">
            Each date is the night that starts that day. Check in from 2 p.m. and check out by noon,
            local time.
          </p>
        </section>
      </main>
    </div>
  );
}
