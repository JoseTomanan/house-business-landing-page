import { Check, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { MESSENGER_URL } from "@/constants";
import { useDialogBack } from "./use-dialog-back";
import type { RoomNight } from "@/lib/availability";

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
          className={`${entry} inquiry-card fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 text-ink shadow-xl`}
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
          <Dialog.Description className="sr-only">Send the room and date to management.</Dialog.Description>
          <InquiryActions message={message} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function InquiryActions({ message, disabled = false }: { message: string; disabled?: boolean }) {
  const [feedback, setFeedback] = useState<"copied" | "copied-pointer" | "failed" | null>(null);
  const destination = new URL(MESSENGER_URL);
  destination.searchParams.set("text", message);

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
      <p className={`my-4 rounded-xl bg-paper p-4 ${disabled ? "text-muted-ink" : "select-all"}`}>
        {message}
      </p>
      <p role="status" className="mb-4 text-sm text-muted-ink">
        {feedback === "failed"
          ? "Select and copy the message above, then paste it in Messenger."
          : feedback
            ? "Copied! Paste the message in Messenger if the chat opens blank."
            : "If the chat opens blank, copy this message and paste it in Messenger."}
      </p>
      <button
        type="button"
        disabled={disabled}
        className="tap-control mb-2 min-h-11 w-full cursor-pointer rounded-full border border-line font-semibold enabled:hover:bg-paper disabled:cursor-default disabled:opacity-50"
        onClick={(event) => copyMessage(event.detail > 0)}
      >
        <span className="relative">
          Copy message
          {feedback && feedback !== "failed" && (
            <Check
              aria-hidden="true"
              size={18}
              className={`absolute top-1/2 left-full ml-2 -translate-y-1/2 ${feedback === "copied-pointer" ? "copy-entry" : ""}`}
            />
          )}
        </span>
      </button>
      <a
        href={disabled ? undefined : destination.href}
        role={disabled ? "link" : undefined}
        aria-disabled={disabled || undefined}
        target="_blank"
        rel="noopener noreferrer"
        className="tap-control flex min-h-12 items-center justify-center rounded-full bg-lagoon px-4 font-semibold text-white hover:bg-ink aria-disabled:pointer-events-none aria-disabled:opacity-50"
      >
        Open Messenger
      </a>
    </>
  );
}
