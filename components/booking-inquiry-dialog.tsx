import { Check, Copy, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { FaFacebookMessenger, FaViber, FaWhatsapp } from "react-icons/fa6";
import { MESSENGER_URL, VIBER_NUMBER, WHATSAPP_NUMBER } from "@/constants";
import type { RoomNight } from "@/lib/availability";
import { phoneLink } from "@/lib/phone-link";
import { useDialogBack } from "./use-dialog-back";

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
  const entry = pointerEntry ? "dialog-entry" : "";
  const close = useDialogBack(onDismiss);
  const message = `Greetings! I want to book Room ${room} for date ${date}.`;

  return (
    <Dialog.Root open onOpenChange={close}>
      <Dialog.Portal>
        <Dialog.Overlay className={`${entry} fixed inset-0 z-50 bg-ink/50`} />
        <Dialog.Content
          className={`${entry} inquiry-card fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-4 text-ink shadow-xl sm:p-6`}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onReturnFocus();
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <Dialog.Title className="font-display text-2xl sm:text-3xl">Booking inquiry</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="tap-control -mt-2 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-tide active:bg-line"
            >
              <X size={20} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Send the room and date to management.</Dialog.Description>
          <InquiryActions message={message} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function InquiryActions({ message, disabled = false }: { message: string; disabled?: boolean }) {
  const [feedback, setFeedback] = useState<"copied" | "copied-pointer" | "failed" | null>(null);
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
    <>
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-tide py-2 pr-1 pl-3">
        <p className={disabled ? "text-muted-ink" : "select-all"}>{message}</p>
        <button
          type="button"
          aria-label="Copy message"
          disabled={disabled}
          className="tap-control inquiry-action grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-lagoon enabled:hover:bg-line enabled:active:bg-line disabled:cursor-default disabled:opacity-50"
          onClick={(event) => copyMessage(event.detail > 0)}
        >
          {copied ? (
            <Check aria-hidden="true" size={18} className={feedback === "copied-pointer" ? "copy-entry" : ""} />
          ) : (
            <Copy aria-hidden="true" size={18} />
          )}
        </button>
      </div>
      <p role="status" className="my-2 text-sm text-muted-ink">
        {feedback === "failed"
          ? "Select the message above and copy it manually."
          : copied
            ? "Message copied. Paste it if the chat opens blank."
            : "If the chat opens blank, copy and paste the message above."}
      </p>
      <h3 className="mb-2 font-semibold">Send via</h3>
      <div className="grid grid-cols-3 gap-1 sm:gap-2">
        {channels.map(({ name, icon: Icon, color, href }) => {
          if (!href) return null;
          const destination = new URL(href);
          destination.searchParams.set("text", message);

          return (
            <a
              key={name}
              href={disabled ? undefined : destination.href}
              role={disabled ? "link" : undefined}
              aria-disabled={disabled || undefined}
              target={destination.protocol === "https:" ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="tap-control inquiry-action flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border border-line py-2 text-sm font-semibold hover:border-lagoon hover:bg-tide active:bg-line aria-disabled:pointer-events-none aria-disabled:opacity-50 sm:min-h-11 sm:flex-row sm:gap-2"
            >
              <Icon aria-hidden="true" size={24} className={color} />
              {name}
            </a>
          );
        })}
      </div>
    </>
  );
}
