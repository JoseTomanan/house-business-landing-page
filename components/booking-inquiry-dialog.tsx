import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { MESSENGER_URL } from "@/constants";
import type { RoomNight } from "@/lib/availability";

type BookingInquiryProps = {
  selection: RoomNight;
  onDismiss: () => void;
  onReturnFocus: () => void;
};

export function BookingInquiryDialog({ selection: { date, room }, onDismiss, onReturnFocus }: BookingInquiryProps) {
  const [feedback, setFeedback] = useState("");
  const message = `Greetings! I want to book Room ${room} for date ${date}.`;
  const destination = new URL(MESSENGER_URL);
  destination.searchParams.set("text", message);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setFeedback("Copied! Paste the message in Messenger if the chat opens blank.");
    } catch {
      setFeedback("Select and copy the message above, then paste it in Messenger.");
    }
  }

  return (
    <Dialog.Root defaultOpen onOpenChange={onDismiss}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/50" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 text-ink shadow-xl"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onReturnFocus();
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <Dialog.Title className="text-xl font-semibold">Send booking inquiry to Messenger</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="tap-control -mt-2 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-paper"
            >
              <X size={20} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="my-4 select-all rounded-xl bg-paper p-4">
            {message}
          </Dialog.Description>
          <p role="status" className="mb-4 text-sm text-muted-ink">
            {feedback || "If the chat opens blank, copy this message and paste it in Messenger."}
          </p>
          <button
            type="button"
            className="tap-control mb-2 min-h-11 w-full cursor-pointer rounded-full border border-line font-semibold hover:bg-paper"
            onClick={copyMessage}
          >
            Copy message
          </button>
          <a
            href={destination.href}
            target="_blank"
            rel="noopener noreferrer"
            className="tap-control flex min-h-12 items-center justify-center rounded-full bg-lagoon px-4 font-semibold text-white hover:bg-ink"
          >
            Open Messenger
          </a>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
