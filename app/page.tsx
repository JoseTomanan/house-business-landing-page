import { MapPin } from "lucide-react";
import { AvailabilitySearch } from "@/components/availability-search";
import { ContactFooter } from "@/components/contact-footer";
import { FaqAccordion } from "@/components/faq-accordion";
import { HeroButtons } from "@/components/hero-buttons";
import { HeroCarousel } from "@/components/hero-carousel";
import { RoomList } from "@/components/room-carousel";
import {
  FACEBOOK_URL,
  GOOGLE_MAPS_URL,
  HOUSE_ADDRESS,
  MESSENGER_URL,
  MOBILE_NUMBER,
  VIBER_NUMBER,
  WHATSAPP_NUMBER,
} from "@/constants";

function phoneLink(prefix: string, number: string) {
  const digits = number.replace(/[\s()-]/g, "").replace(/^\+/, "");
  return /^\d+$/.test(digits) ? prefix + digits : undefined;
}

const contacts = [
  { label: MOBILE_NUMBER, href: phoneLink("tel:+", MOBILE_NUMBER) },
  { label: "Messenger", href: MESSENGER_URL },
  { label: "Viber", href: phoneLink("viber://chat?number=%2B", VIBER_NUMBER) },
  { label: "WhatsApp", href: phoneLink("https://wa.me/", WHATSAPP_NUMBER) },
  { label: "Facebook", href: FACEBOOK_URL },
];

export default function Home() {
  return (
    <>
      <main className="page-shell">
        <header className="flex flex-col gap-5 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-[clamp(2rem,9.8vw,4.5rem)] leading-none tracking-tight">
              Tomanan Transient House
            </h1>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-start gap-2 text-pretty text-sm text-muted-ink underline-offset-4 hover:underline sm:text-base"
            >
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {HOUSE_ADDRESS}
            </a>
          </div>
          <HeroButtons />
        </header>

        <HeroCarousel />

        <section aria-labelledby="rooms-heading" className="py-9 sm:py-14">
          <h2 id="rooms-heading" className="mb-5 font-display text-4xl sm:mb-7 sm:text-5xl">Rooms</h2>
          <RoomList />
        </section>

        <section
          id="availability"
          aria-labelledby="availability-heading"
          tabIndex={-1}
          className="scroll-mt-4 border-y border-line py-8 sm:py-12"
        >
          <AvailabilitySearch />
        </section>

        <section aria-labelledby="faqs-heading" className="grid gap-5 py-9 sm:py-14 md:grid-cols-[1fr_2fr]">
          <h2 id="faqs-heading" className="font-display text-4xl sm:text-5xl">FAQs</h2>
          <FaqAccordion />
        </section>
      </main>
      <ContactFooter>
        <div className="page-shell grid gap-4 py-9 sm:py-12 md:grid-cols-[1fr_2fr]">
          <h2 id="contact-heading" className="font-display text-4xl sm:text-5xl">Contact us</h2>
          <address className="flex flex-wrap items-center gap-x-6 not-italic">
            {contacts.map(({ label, href }) => (
              <a
                key={label}
                className="contact-link"
                href={href}
                target={href?.startsWith("https:") ? "_blank" : undefined}
                rel="noopener noreferrer"
              >
                {label}
              </a>
            ))}
          </address>
        </div>
      </ContactFooter>
    </>
  );
}
