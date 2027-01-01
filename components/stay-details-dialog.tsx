import { ArrowLeft, Users } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { InquiryActions } from "./booking-inquiry-dialog";
import { useDialogBack } from "./use-dialog-back";
import { BIG_ROOM_NUMBER, type RoomNumber, type Stay } from "@/lib/availability";
import { buildStayInquiry, getEstimatedRoomTotal } from "@/lib/stay-inquiry";

const shortDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", month: "short", day: "numeric", year: "numeric",
});

const explanations: Partial<Record<Stay["status"], string>> = {
  "Room switch required": "A room is available each night, but you’ll need to switch rooms during your stay. Ask management to arrange the switch.",
  "No match": "We couldn’t confirm a room for every night of your stay.",
  "Availability unknown": "Some nights have no published status. Management can check these dates for you.",
  "Can’t check full stay": "Some nights fall beyond the 365 published nights. Ask management about the full stay.",
};

type StayDetailsProps = {
  stay: Stay;
  nights: number;
  pointerEntry: boolean;
  onDismiss: () => void;
  onReturnFocus: () => void;
};

export function StayDetailsDialog({ stay, nights, pointerEntry, onDismiss, onReturnFocus }: StayDetailsProps) {
  const [room, setRoom] = useState<RoomNumber>();
  const entry = pointerEntry ? "dialog-entry" : "";
  const close = useDialogBack(onDismiss);
  const { checkIn, checkout, rooms, status } = stay;
  const choosingRoom = rooms.length > 0 && !room;
  const message = buildStayInquiry(checkIn, checkout, choosingRoom ? "–" : room);

  return (
    <Dialog.Root open onOpenChange={close}>
      <Dialog.Portal>
        <Dialog.Overlay className={`${entry} fixed inset-0 z-50 bg-ink/50`} />
        <Dialog.Content
          className={`${entry} availability-dialog fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-2xl bg-white text-ink shadow-xl`}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onReturnFocus();
          }}
        >
          <Dialog.Close className="tap-control -mt-2 -ml-2 flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold text-lagoon hover:bg-tide active:bg-tide">
            <ArrowLeft aria-hidden="true" size={18} /> Back to calendar
          </Dialog.Close>
          <Dialog.Title className="font-display text-2xl sm:text-3xl">
            {rooms.length ? "Stay details" : status}
          </Dialog.Title>
          <Dialog.Description className="my-3 grid grid-cols-2 gap-2 text-sm text-muted-ink">
            <span>
              Check-in <time className="block font-semibold text-ink" dateTime={checkIn}>{shortDate.format(new Date(checkIn))}</time>
            </span>
            <span>
              Checkout <time className="block font-semibold text-ink" dateTime={checkout}>{shortDate.format(new Date(checkout))}</time>
            </span>
          </Dialog.Description>
          {rooms.length ? (
            <fieldset>
              <legend className="mb-2 font-semibold">Choose a room · {nights} {nights === 1 ? "night" : "nights"}</legend>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {rooms.map((number) => (
                  <button
                    key={number}
                    type="button"
                    aria-label={number === BIG_ROOM_NUMBER ? "Room 5 (big room)" : `Room ${number}`}
                    aria-pressed={room === number}
                    className="tap-control room-choice flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-full border border-line px-2 font-semibold active:bg-tide aria-pressed:bg-lagoon aria-pressed:text-white"
                    onClick={() => setRoom(number)}
                  >
                    {number}
                    {number === BIG_ROOM_NUMBER && <Users aria-hidden="true" size={18} />}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <p className="text-muted-ink">{explanations[status]}</p>
          )}
          {rooms.length > 0 && (
            <div className="mt-3 border-t border-line pt-3">
              <p aria-live="polite" className="flex flex-wrap justify-between gap-x-2 font-semibold">
                Estimated room total
                <span className="tabular-nums">
                  ₱{room ? getEstimatedRoomTotal(room, nights).toLocaleString("en-PH") : "—"}
                </span>
              </p>
              <p className="mt-1 text-pretty text-sm text-muted-ink">
                Include your guest count in your message so we can confirm the final price.
              </p>
            </div>
          )}
          <InquiryActions key={message} message={message} disabled={choosingRoom} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
