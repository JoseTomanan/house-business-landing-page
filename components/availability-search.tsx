"use client";

import { Minus, Plus, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useLayoutEffect, useRef, useState } from "react";
import { AvailabilityCalendar } from "./availability-calendar";
import { useAvailability } from "./use-availability";
import { useDialogBack } from "./use-dialog-back";

const stepClass = "tap-control grid size-12 place-items-center rounded-full text-lagoon hover:bg-tide active:bg-line disabled:opacity-40";

export function AvailabilitySearch() {
  const availability = useAvailability();
  const [value, setValue] = useState("1");
  const [submitted, setSubmitted] = useState(false);
  const [mode, setMode] = useState<"browse" | number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const submit = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [pointerEntry, setPointerEntry] = useState(false);
  const nights = Number(value);
  const valid = /^\d+$/.test(value) && nights >= 1 && nights <= 365;
  const error = submitted && !valid;

  // A guest can type into the server-rendered field before React attaches its handlers.
  useLayoutEffect(() => {
    if (input.current) setValue(input.current.value);
  }, []);

  function open(mode: "browse" | number, button: HTMLButtonElement) {
    opener.current = button;
    button.focus();
    availability.openCalendar();
    setMode(mode);
  }

  return (
    <div ref={availability.container} className="grid gap-4 lg:grid-cols-[1fr_2fr] lg:gap-5">
      <div>
        <h2 id="availability-heading" className="font-display text-4xl sm:text-5xl">
          Availability
        </h2>
        <p className="mt-2 text-sm text-muted-ink sm:text-base">
          Check-in from 2 p.m. · Checkout by noon
        </p>
      </div>
      <div>
        <button
          type="button" aria-haspopup="dialog"
          className="tap-control min-h-11 rounded-lg text-sm font-semibold text-lagoon underline underline-offset-4 active:bg-line sm:text-base"
          onClick={(event) => {
            setPointerEntry(event.detail > 0);
            open("browse", event.currentTarget);
          }}
        >
          View all availability
        </button>
        <form
          className="mt-2 flex flex-wrap items-center gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
            if (!valid) return input.current?.focus();
            if (submit.current) open(nights, submit.current);
          }}
        >
          <div className="flex w-full flex-wrap items-center justify-between gap-x-3 sm:w-auto">
            <label htmlFor="nights" className="text-base font-semibold">Nights</label>
            <div className="flex w-fit items-center rounded-md border border-line bg-white px-1">
              <button
                type="button" aria-label="Decrease nights" className={stepClass}
                disabled={valid && nights === 1}
                onClick={() => setValue(String(valid ? nights - 1 : 1))}
              >
                <Minus size={18} aria-hidden="true" />
              </button>
              <input
                ref={input}
                id="nights"
                inputMode="numeric"
                enterKeyHint="search"
                autoComplete="off"
                value={value}
                aria-invalid={error}
                aria-describedby={error ? "nights-error" : undefined}
                onChange={(event) => setValue(event.target.value)}
                className="h-11 w-16 rounded-lg text-center text-base font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-lagoon"
              />
              <button
                type="button" aria-label="Increase nights" className={stepClass}
                disabled={valid && nights === 365}
                onClick={() => setValue(String(valid ? nights + 1 : 1))}
              >
                <Plus size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <button
            ref={submit} type="submit" aria-haspopup="dialog"
            className="tap-control min-h-12 w-full rounded-md bg-lagoon px-6 font-semibold text-white hover:bg-ink active:bg-ink sm:w-auto"
            onClick={(event) => setPointerEntry(event.detail > 0)}
          >
            Check availability
          </button>
        </form>
        {error && <p id="nights-error" role="alert" className="mt-2 text-sm text-red-900">Enter a whole number from 1 to 365.</p>}
      </div>
      {mode !== null && (
        <AvailabilityDialog
          availability={availability}
          pointerEntry={pointerEntry}
          nights={mode === "browse" ? null : mode}
          onDismiss={() => setMode(null)}
          onReturnFocus={() => opener.current?.focus()}
        />
      )}
    </div>
  );
}

type DialogProps = {
  availability: ReturnType<typeof useAvailability>;
  pointerEntry: boolean;
  nights: number | null;
  onDismiss: () => void;
  onReturnFocus: () => void;
};

function AvailabilityDialog({ availability, pointerEntry, nights, onDismiss, onReturnFocus }: DialogProps) {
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
            <Dialog.Title className="font-display text-3xl sm:text-4xl">
              {nights ? `Check-in for ${nights} ${nights === 1 ? "night" : "nights"}` : "All availability"}
            </Dialog.Title>
            <Dialog.Close aria-label="Close calendar" className="tap-control grid size-11 shrink-0 place-items-center rounded-full bg-paper active:bg-tide">
              <X size={20} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-sm text-muted-ink">
            {nights ? "Select a check-in date to see rooms for your entire stay." : "Select a date, then choose an available room to inquire."}
          </Dialog.Description>
          <AvailabilityCalendar calendar={availability} nights={nights} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
