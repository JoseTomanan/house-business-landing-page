import { MapPin, Phone } from "lucide-react";
import Image from "next/image";
import { FaFacebook, FaFacebookMessenger, FaGithub } from "react-icons/fa6";
import { AvailabilitySearch } from "@/components/availability-search";
import { ContactFooter } from "@/components/contact-footer";
import { FaqAccordion } from "@/components/faq-accordion";
import { MessengerButton } from "@/components/messenger-button";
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
import { phoneLink } from "@/lib/phone-link";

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
        <h2 id="contact-heading" className="font-display text-section">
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
        <span className="size-8 shrink-0 sm:size-9">
          <Image
            src="/house-with-garden.svg"
            alt=""
            width={36}
            height={36}
            className="size-full"
          />
        </span>
        <span className="font-semibold">Tomanan Transient House</span>
      </header>

      <main>
        <div className="relative isolate overflow-hidden bg-ink">
          <HeroCarousel />
          <div className="hero-caption pointer-events-none absolute inset-x-0 bottom-0 text-center text-white">
            <div className="page-shell flex flex-col items-center gap-2">
              <p className="text-base font-medium text-tide sm:text-lg">
                Clean. Comfortable. Convenient.
              </p>
              <h1 className="hero-title font-display max-w-[10em] text-balance sm:max-w-none">
                Tomanan Transient House
              </h1>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto max-sm:max-w-[23em] text-balance text-sm font-semibold underline-offset-4 hover:underline sm:text-base"
              >
                <MapPin className="mr-1 inline size-4 align-text-bottom" aria-hidden="true" />
                {HOUSE_ADDRESS}
              </a>
              <HeroButtons />
            </div>
          </div>
        </div>

        <div className="page-shell">
          <section aria-labelledby="rooms-heading" className="py-6 sm:py-8 lg:py-10">
            <h2 id="rooms-heading" className="mb-3 font-display text-section sm:mb-4">Rooms</h2>
            <RoomCarousel />
          </section>

          <section
            id="availability"
            aria-labelledby="availability-heading"
            tabIndex={-1}
            className="mb-8 scroll-mt-4 rounded-3xl bg-paper p-4 shadow-availability sm:mb-12 sm:p-8"
          >
            <AvailabilitySearch />
            <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5 md:flex-row md:items-center md:justify-between">
              <p className="text-pretty">Send your guest count so we can confirm availability.</p>
              <MessengerButton />
            </div>
            <p className="mt-4 text-balance text-sm text-muted-ink">
              Check-in from 2 p.m. · Checkout by noon · Philippine time
            </p>
          </section>

          <section
            aria-labelledby="faqs-heading"
            className="mb-8 grid gap-3 sm:mb-12 sm:gap-4 md:grid-cols-[1fr_2fr] md:gap-8 lg:gap-12"
          >
            <h2 id="faqs-heading" className="font-display text-section">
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
