import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { AvailabilityCalendar } from "./availability-calendar";
import type { useAvailability } from "./use-availability";
import { useDialogBack } from "./use-dialog-back";

type DialogProps = {
  availability: ReturnType<typeof useAvailability>;
  pointerEntry: boolean;
  nights: number | null;
  onDismiss: () => void;
  onReturnFocus: () => void;
};

export default function AvailabilityDialog({ availability, pointerEntry, nights, onDismiss, onReturnFocus }: DialogProps) {
  const [open, setOpen] = useState(true);
  const close = useDialogBack(() => setOpen(false));
  const entry = pointerEntry ? "calendar-entry" : "";
  return (
    <Dialog.Root open={open} onOpenChange={close}>
      <Dialog.Portal>
        <Dialog.Overlay className={`${entry} fixed inset-0 z-50 bg-ink/50`} />
        <Dialog.Content
          className={`${entry} availability-dialog calendar-sheet fixed inset-x-0 bottom-0 z-50 overflow-y-auto overscroll-contain rounded-t-3xl bg-white text-ink shadow-xl sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[94dvh] sm:w-[min(42rem,94vw)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl`}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (open) return;
            onDismiss();
            onReturnFocus();
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <Dialog.Title className="font-display text-2xl text-balance sm:text-3xl">
              {nights ? `Check-in for ${nights} ${nights === 1 ? "night" : "nights"}` : "Availability calendar"}
            </Dialog.Title>
            <Dialog.Close aria-label="Close calendar" className="tap-control grid size-11 shrink-0 place-items-center rounded-full bg-tide hover:bg-line active:bg-line">
              <X size={20} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-pretty text-sm text-muted-ink">
            {nights ? "Select a check-in date to see rooms for your entire stay." : "Select a date, then choose an available room to inquire."}
          </Dialog.Description>
          <AvailabilityCalendar calendar={availability} nights={nights} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
