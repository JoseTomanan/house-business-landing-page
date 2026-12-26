import { House, MapPin, MessageCircle, Phone } from "lucide-react";
import { FaFacebook, FaFacebookMessenger, FaGithub } from "react-icons/fa6";
import { AvailabilityCalendar } from "@/components/availability-calendar";
import { ContactFooter } from "@/components/contact-footer";
import { FaqAccordion } from "@/components/faq-accordion";
import { HeroButtons } from "@/components/hero-buttons";
import { HeroCarousel } from "@/components/hero-carousel";
import { RoomCarousel } from "@/components/room-carousel";
import {
  FACEBOOK_URL,
  GOOGLE_MAPS_URL,
  HOUSE_ADDRESS,
  MESSENGER_URL,
  MOBILE_NUMBER,
  VIBER_NUMBER,
  WHATSAPP_NUMBER,
} from "@/constants";
import { Button } from "@/components/ui/button";

function phoneLink(prefix: string, number: string) {
  const digits = number.replace(/[\s()-]/g, "").replace(/^\+/, "");
  return /^\d+$/.test(digits) ? prefix + digits : undefined;
}

const contacts = [
  { label: "Facebook", icon: FaFacebook, href: FACEBOOK_URL },
  { label: "Messenger", icon: FaFacebookMessenger, href: MESSENGER_URL },
  {
    label: "Tomanan Transient House Viber",
    number: VIBER_NUMBER,
    href: phoneLink("viber://chat?number=%2B", VIBER_NUMBER),
  },
  {
    label: "Tomanan Transient House WhatsApp",
    number: WHATSAPP_NUMBER,
    href: phoneLink("https://wa.me/", WHATSAPP_NUMBER),
  },
  {
    label: "Mobile",
    number: MOBILE_NUMBER,
    icon: Phone,
    href: phoneLink("tel:+", MOBILE_NUMBER),
  },
];

function ContactSection() {
  return (
    <ContactFooter>
      <div className="page-shell flex flex-col items-start justify-between gap-4 py-8 lg:flex-row lg:flex-wrap lg:items-center lg:py-12">
        <h2 id="contact-heading" className="font-display text-4xl sm:text-5xl">
          Contact us
        </h2>
        <address className="grid grid-cols-[3rem_1fr] gap-x-2 gap-y-1 not-italic min-[820px]:flex min-[820px]:flex-wrap min-[820px]:gap-2">
          {contacts.map(({ label, icon: Icon, href, number }) => {
            const content = Icon ? (
              <>
                <Icon size={24} aria-hidden="true" />
                <span className="sr-only">{label}</span>
                {number}
              </>
            ) : (
              <span className="flex flex-col text-sm leading-5">
                <span className="font-semibold text-paper">{label}</span>
                <span className="text-base">{number}</span>
              </span>
            );
            return href ? (
              <a
                key={label}
                className={number ? "contact-link col-span-2" : "contact-link"}
                href={href}
                title={label}
                target={href.startsWith("https:") ? "_blank" : undefined}
                rel="noopener noreferrer"
              >
                {content}
              </a>
            ) : (
              <span key={label} className="contact-link col-span-2" title={label}>
                {content}
              </span>
            );
          })}
        </address>
        <div className="flex w-full flex-wrap items-center gap-4 border-t border-paper/20 pt-4 text-sm text-tide">
          <a
            href="https://github.com/JoseTomanan"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 underline-offset-4 hover:underline"
          >
            <FaGithub size={18} aria-hidden="true" />
            @JoseTomanan
          </a>
          <a
            href="https://github.com/JoseTomanan/house-business-landing-page"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            GitHub repository
          </a>
        </div>
      </div>
    </ContactFooter>
  );
}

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
        <div className="relative isolate overflow-hidden bg-ink">
          <HeroCarousel />
          <div className="hero-caption pointer-events-none absolute inset-x-0 bottom-0 text-center text-white">
            <div className="page-shell flex flex-col items-center gap-2 sm:gap-3">
              <p className="text-sm font-medium tracking-wide text-tide sm:text-lg lg:text-xl">
                Clean. Comfortable. Convenient.
              </p>
              <h1 className="font-display text-[clamp(2rem,9vw,4.75rem)] leading-none tracking-[-0.015em]">
                Tomanan Transient House
              </h1>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto text-balance text-xs font-semibold underline-offset-4 hover:underline lg:text-sm"
              >
                <MapPin className="mr-1 inline size-4 align-text-bottom" aria-hidden="true" />
                {HOUSE_ADDRESS}
              </a>
              <HeroButtons />
            </div>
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
            <RoomCarousel />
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
            <div className="mt-5 flex flex-col gap-4 border-t border-line pt-5 lg:flex-row lg:items-center lg:justify-between">
              <p className="text-sm leading-relaxed sm:text-base">
                Send your room number, check-in date, and checkout date.{" "}
                <span className="sm:block">Management confirms availability in Messenger.</span>
              </p>
              <Button asChild className="tap-control min-h-12 rounded-full bg-lagoon text-white hover:bg-ink sm:self-start sm:px-6 lg:self-center">
                <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-5" aria-hidden="true" />
                  Message us on Facebook
                </a>
              </Button>
            </div>
            <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-muted-ink">
              Each date is the night that starts that day. Check in from 2 p.m. and check out by noon,
              local time.
            </p>
          </section>

          <section
            aria-labelledby="faqs-heading"
            className="mx-auto mb-8 grid max-w-6xl gap-5 sm:mb-12 md:grid-cols-[1fr_2fr] md:gap-8 lg:gap-12"
          >
            <h2 id="faqs-heading" className="font-display text-4xl sm:text-5xl">
              FAQs
            </h2>
            <FaqAccordion />
          </section>
        </div>
      </main>
      <ContactSection />
    </>
  );
}
