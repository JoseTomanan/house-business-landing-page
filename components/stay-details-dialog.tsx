import { ArrowLeft } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { InquiryActions } from "./booking-inquiry-dialog";
import { useDialogBack } from "./use-dialog-back";
import type { RoomNumber, Stay } from "@/lib/availability";
import { buildStayInquiry, formatStayDate, getEstimatedRoomTotal } from "@/lib/stay-inquiry";

const explanations: Partial<Record<Stay["status"], string>> = {
  "No match": "Every room is booked or unavailable for at least one of these nights.",
  "Availability unknown": "Some nights have no published status. Management can check these dates for you.",
  "Can’t check full stay": "Some nights fall beyond the 365 published nights. Ask management about the full stay.",
};

type StayDetailsProps = {
  stay: Stay;
  nights: number;
  onDismiss: () => void;
  onReturnFocus: () => void;
};

export function StayDetailsDialog({ stay, nights, onDismiss, onReturnFocus }: StayDetailsProps) {
  const [room, setRoom] = useState<RoomNumber>();
  const close = useDialogBack(onDismiss);
  const { checkIn, checkout, rooms, status } = stay;
  // Size the centered dialog with a real inquiry before the guest picks a room.
  const previewRoom = room ?? rooms[0];
  const message = buildStayInquiry(checkIn, checkout, previewRoom);

  return (
    <Dialog.Root open onOpenChange={close}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/50" />
        <Dialog.Content
          className="availability-dialog fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-2xl bg-white text-ink shadow-xl"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onReturnFocus();
          }}
        >
          <Dialog.Close className="tap-control -ml-2 flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold text-lagoon active:bg-tide">
            <ArrowLeft aria-hidden="true" size={18} /> Back to calendar
          </Dialog.Close>
          <Dialog.Title className="mt-2 font-display text-3xl">
            {rooms.length ? "Stay details" : status}
          </Dialog.Title>
          <Dialog.Description className="my-4 text-sm leading-relaxed text-muted-ink">
            Check-in <strong>{formatStayDate(checkIn)}</strong> · 2 p.m.<br />
            Checkout <strong>{formatStayDate(checkout)}</strong> · noon
          </Dialog.Description>
          {rooms.length ? (
            <fieldset>
              <legend className="mb-2 font-semibold">Choose a room for {nights} {nights === 1 ? "night" : "nights"}</legend>
              <div className="flex flex-wrap gap-2">
                {rooms.map((number) => (
                  <button
                    key={number}
                    type="button"
                    aria-pressed={room === number}
                    className="tap-control min-h-11 rounded-full border border-line px-4 font-semibold active:bg-tide aria-pressed:bg-lagoon aria-pressed:text-white"
                    onClick={() => setRoom(number)}
                  >
                    Room {number}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <p className="text-muted-ink">{explanations[status]}</p>
          )}
          <div className={previewRoom && !room ? "invisible" : undefined}>
            {previewRoom && (
              <div aria-live="polite" className="mt-5 border-t border-line pt-4">
                <p className="font-semibold">
                  Estimated room total · ₱{getEstimatedRoomTotal(previewRoom, nights).toLocaleString("en-PH")}
                </p>
                <p className="mt-1 text-sm text-muted-ink">
                  Add your guest count in Messenger. Management confirms extra guests and final pricing.
                </p>
              </div>
            )}
            <InquiryActions key={message} message={message} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
