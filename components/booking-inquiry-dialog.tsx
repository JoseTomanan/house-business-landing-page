import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { FaFacebookMessenger, FaViber, FaWhatsapp } from "react-icons/fa6";
import { MESSENGER_URL, VIBER_NUMBER, WHATSAPP_NUMBER } from "@/constants";
import type { RoomNight } from "@/lib/availability";
import { phoneLink } from "@/lib/phone-link";

const channels = [
  { name: "Messenger", icon: FaFacebookMessenger, color: "text-[#0866ff]", href: MESSENGER_URL },
  { name: "Viber", icon: FaViber, color: "text-[#7360f2]", href: phoneLink("viber://chat?number=%2B", VIBER_NUMBER) },
  { name: "WhatsApp", icon: FaWhatsapp, color: "text-[#128c50]", href: phoneLink("https://wa.me/", WHATSAPP_NUMBER) },
];

type BookingInquiryProps = {
  selection: RoomNight;
  pointerEntry: boolean;
  onDismiss: () => void;
  onReturnFocus: () => void;
};

export function BookingInquiryDialog({ selection: { date, room }, pointerEntry, onDismiss, onReturnFocus }: BookingInquiryProps) {
  const [feedback, setFeedback] = useState<"copied" | "copied-pointer" | "failed" | null>(null);
  const entry = pointerEntry ? "dialog-entry" : "";
  const message = `Greetings! I want to book Room ${room} for date ${date}.`;
  const copied = feedback === "copied" || feedback === "copied-pointer";

  async function copyMessage(animate: boolean) {
    try {
      await navigator.clipboard.writeText(message);
      setFeedback(animate ? "copied-pointer" : "copied");
    } catch {
      setFeedback("failed");
    }
  }

  return (
    <Dialog.Root defaultOpen onOpenChange={onDismiss}>
      <Dialog.Portal>
        <Dialog.Overlay className={`${entry} fixed inset-0 z-50 bg-ink/50`} />
        <Dialog.Content
          className={`${entry} inquiry-card fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 text-ink shadow-xl`}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onReturnFocus();
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <Dialog.Title className="text-xl font-semibold">Booking inquiry</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="tap-control -mt-2 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-paper"
            >
              <X size={20} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="mt-4 rounded-xl bg-paper px-4 pt-4 pb-2">
            <Dialog.Description className="select-all">{message}</Dialog.Description>
            <button
              type="button"
              className="tap-control -ml-2 mt-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm font-semibold text-lagoon hover:bg-tide"
              onClick={(event) => copyMessage(event.detail > 0)}
            >
              {copied ? (
                <Check aria-hidden="true" size={16} className={feedback === "copied-pointer" ? "copy-entry" : ""} />
              ) : (
                <Copy aria-hidden="true" size={16} />
              )}
              {copied ? "Copied!" : "Copy message"}
            </button>
          </div>
          <p role="status" className="mt-3 mb-4 text-sm text-muted-ink">
            {feedback === "failed"
              ? "Select the message above and copy it manually."
              : copied
                ? "Message copied. Paste it if the chat opens blank."
                : "If the chat opens blank, copy and paste the message above."}
          </p>
          <h3 className="mb-2 font-semibold">Send via</h3>
          <div className="grid gap-2">
            {channels.map(({ name, icon: Icon, color, href }) => {
              if (!href) return null;
              const destination = new URL(href);
              destination.searchParams.set("text", message);

              return (
                <a
                  key={name}
                  href={destination.href}
                  target={destination.protocol === "https:" ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="tap-control flex min-h-14 items-center gap-3 rounded-xl border border-line px-4 font-semibold hover:border-lagoon hover:bg-paper"
                >
                  <Icon aria-hidden="true" size={24} className={color} />
                  {name}
                  <ArrowUpRight aria-hidden="true" size={18} className="ml-auto text-muted-ink" />
                </a>
              );
            })}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
