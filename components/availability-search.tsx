"use client";

import { Minus, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { useLayoutEffect, useRef, useState } from "react";
import { useAvailability } from "./use-availability";
import { loadAvailabilityDialog } from "./load-availability-dialog";

const AvailabilityDialog = dynamic(loadAvailabilityDialog);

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
    <div ref={availability.container} onPointerEnter={loadAvailabilityDialog} onFocus={loadAvailabilityDialog}>
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <h2 id="availability-heading" className="font-display text-section text-lagoon">
          Availability
        </h2>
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
      </div>
      <p className="mt-1 text-pretty text-muted-ink sm:mt-2">
        Find check-in dates with the same room free every night.
      </p>
      <form
        className="mt-3 flex flex-wrap items-center gap-3 sm:mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          if (!valid) return input.current?.focus();
          if (submit.current) open(nights, submit.current);
        }}
      >
        <div className="flex w-full flex-wrap items-center justify-between gap-x-3 sm:w-auto">
          <label htmlFor="nights" className="text-base font-semibold">Nights</label>
          <div className="flex w-fit items-center rounded-full border border-line bg-white px-1">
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
          className="tap-control min-h-12 w-full rounded-full bg-lagoon px-6 font-semibold text-white hover:bg-deep-lagoon active:bg-deep-lagoon sm:w-auto"
          onClick={(event) => setPointerEntry(event.detail > 0)}
        >
          Check availability
        </button>
      </form>
      {error && <p id="nights-error" role="alert" className="mt-2 text-sm text-red-900">Enter a whole number from 1 to 365.</p>}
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
