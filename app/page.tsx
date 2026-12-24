import { ArrowDown, House, MapPin } from "lucide-react";
import { RoomCarousel } from "@/components/room-carousel";

export default function Home() {
  return (
    <div className="page-shell">
      <header className="flex items-center gap-3 border-b border-line py-4 sm:py-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-tide text-lagoon">
          <House size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold tracking-wide">Tomanan Transient House</span>
      </header>

      <main>
        <div className="grid items-center gap-9 py-9 sm:gap-12 sm:py-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12 lg:py-16">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-muted-ink sm:text-base">
              <MapPin className="size-4 shrink-0 text-lagoon" aria-hidden="true" />
              Sta Barbara, Pangasinan, Philippines
            </p>
            <h1 className="mt-3 max-w-[9ch] font-display text-[clamp(3rem,9vw,6.5rem)] leading-[0.92] tracking-[-0.015em] lg:text-[clamp(4.5rem,7vw,6.5rem)]">
              Tomanan Transient House
            </h1>
            <p className="mt-5 max-w-xs text-base leading-relaxed text-muted-ink sm:text-lg">
              Browse five rooms for short stays and compare nightly rates.
            </p>
            <a
              href="#availability"
              className="availability-link tap-control mt-6 inline-flex min-h-12 items-center gap-3 rounded-full bg-lagoon px-5 py-3 text-sm font-semibold text-white sm:mt-8"
            >
              Check availability
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
          </div>

          <RoomCarousel />
        </div>

        <section
          id="availability"
          aria-labelledby="availability-heading"
          tabIndex={-1}
          className="mb-8 scroll-mt-4 rounded-2xl bg-tide px-5 py-7 sm:mb-12 sm:px-9 sm:py-9"
        >
          <h2 id="availability-heading" className="font-display text-4xl sm:text-5xl">
            Availability
          </h2>
          <p className="mt-2 text-base text-muted-ink">The availability calendar is coming soon.</p>
        </section>
      </main>
    </div>
  );
}
