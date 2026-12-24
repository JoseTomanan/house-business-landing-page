"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, Popover } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { MESSENGER_URL } from "@/constants";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  BIG_ROOM_NUMBER,
  dateFromKey,
  getDayAvailability,
  getMonthDates,
  ROOM_NUMBERS,
  type AvailabilityByDate,
  type getAvailabilityWindow,
} from "@/lib/availability";

const monthFormatter = new Intl.DateTimeFormat("en-PH", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});
const dateFormatter = new Intl.DateTimeFormat("en-PH", {
  timeZone: "UTC",
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const dayStyles = {
  Available: { color: "bg-white text-ink", mark: "✓" },
  "Big room only": { color: "bg-gray-200 text-gray-800", mark: "•" },
  "No rooms available": { color: "bg-red-200 text-red-950", mark: "×" },
  "Availability unknown": { color: "bg-slate-50 text-slate-600", mark: "?" },
};

const roomStyles = {
  Booked: "bg-blue-200 text-blue-950",
  Unavailable: "bg-red-200 text-red-950",
  "Availability unknown": "bg-slate-100 text-slate-700",
};

const arrowClassName =
  "calendar-arrow tap-control grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-lagoon aria-disabled:opacity-40";

type CalendarProps = {
  window: Pick<ReturnType<typeof getAvailabilityWindow>, "start" | "end" | "months">;
  availability: AvailabilityByDate;
};

type OpenDay = { date: string; mode: "hover" | "press" };

export function AvailabilityCalendar() {
  const container = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<CalendarProps | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed || !container.current) return;
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fetch("/api/availability", { signal: controller.signal, cache: "no-store" })
        .then((response) => {
          if (!response.ok) throw new Error("Availability request failed");
          return response.json();
        })
        .then(setData)
        .catch(() => {
          if (!controller.signal.aborted) setFailed(true);
        });
    });
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [failed]);

  if (data) return <MonthCalendar {...data} />;

  return (
    <div ref={container} role="status" className="mt-5 min-h-80 text-sm text-muted-ink">
      {failed ? (
        <>
          <p>Availability couldn’t load.</p>
          <button
            type="button"
            className="tap-control mt-3 min-h-11 rounded-full bg-lagoon px-5 font-semibold text-white"
            onClick={() => setFailed(false)}
          >
            Try again
          </button>
        </>
      ) : "Loading availability…"}
    </div>
  );
}

function MonthCalendar({ window: { start, end, months }, availability }: CalendarProps) {
  const [monthIndex, setMonthIndex] = useState(0);
  const [openDay, setOpenDay] = useState<OpenDay | null>(null);
  const [inquiry, setInquiry] = useState<{ date: string; room: string } | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pressedDate = useRef<string>(null);
  const dates = getMonthDates(months[monthIndex]);
  const firstDay = dateFromKey(dates[0]);
  const monthLabel = monthFormatter.format(firstDay);
  const leadingDays = firstDay.getUTCDay();
  const weekCount = Math.ceil((leadingDays + dates.length) / 7);
  const canGoBack = monthIndex > 0;
  const canGoForward = monthIndex < months.length - 1;

  useEffect(() => () => {
    if (hoverTimer.current !== null) clearTimeout(hoverTimer.current);
  }, []);

  function cancelHover() {
    if (hoverTimer.current !== null) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  }

  function showOnHover(date: string, pointerType: string) {
    if (pointerType !== "mouse" || inquiry || openDay?.mode === "press") return;
    cancelHover();
    if (openDay?.date === date) return;

    hoverTimer.current = setTimeout(() => {
      pressedDate.current = null;
      setOpenDay({ date, mode: "hover" });
    }, openDay ? 0 : 160);
  }

  function hideOnLeave(pointerType: string) {
    if (pointerType !== "mouse") return;
    cancelHover();
    if (openDay?.mode !== "hover") return;

    hoverTimer.current = setTimeout(() => {
      setOpenDay((current) => current === openDay ? null : current);
    }, 160);
  }

  function changeMonth(nextMonth: number) {
    if (nextMonth < 0 || nextMonth >= months.length) return;
    cancelHover();
    setOpenDay(null);
    setMonthIndex(nextMonth);
  }

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3
          id="availability-month"
          aria-live="polite"
          aria-atomic="true"
          className="text-xl font-semibold tracking-tight sm:text-2xl"
        >
          {monthLabel}
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            className={arrowClassName}
            aria-label="Previous month"
            aria-controls="availability-table"
            aria-disabled={!canGoBack}
            onClick={() => changeMonth(monthIndex - 1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={arrowClassName}
            aria-label="Next month"
            aria-controls="availability-table"
            aria-disabled={!canGoForward}
            onClick={() => changeMonth(monthIndex + 1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="mt-2 mb-3 text-sm text-muted-ink">Select a date, then choose an available room to inquire.</p>

      <Table
        id="availability-table"
        aria-labelledby="availability-month"
        className="table-fixed border-collapse tabular-nums"
        containerProps={{ className: "rounded-xl border border-line bg-paper" }}
      >
        <TableHeader>
          <TableRow className="border-b border-line">
            {weekdays.map((weekday) => (
              <TableHead key={weekday} scope="col" className="px-0 text-center text-xs text-muted-ink sm:text-sm">
                <span className="sr-only">{weekday}</span>
                <span aria-hidden="true">{weekday.slice(0, 3)}</span>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: weekCount }, (_, week) => (
            <TableRow key={week} className="border-b border-line last:border-b-0">
              {weekdays.map((weekday, dayIndex) => {
                const date = dates[week * 7 + dayIndex - leadingDays];
                const cellClassName = "h-11 border-r border-line p-0 text-center last:border-r-0 sm:h-16";
                if (!date) return <TableCell key={weekday} className={cellClassName} />;

                const day = dateFromKey(date);
                const dayNumber = day.getUTCDate();
                const fullDate = dateFormatter.format(day);
                const isToday = date === start;
                if (date < start || date > end) {
                  return (
                    <TableCell key={weekday} className={cellClassName}>
                      <time dateTime={date} className="text-muted-ink">
                        <span aria-hidden="true">{dayNumber}</span>
                        <span className="sr-only">{fullDate}, outside the availability window</span>
                      </time>
                    </TableCell>
                  );
                }

                const rooms = availability[date];
                const status = getDayAvailability(rooms);
                const style = dayStyles[status];
                const isOpen = openDay?.date === date;
                const panelId = "room-statuses-" + date;

                return (
                  <TableCell key={weekday} className={cellClassName}>
                    <Popover.Root
                      open={isOpen}
                      onOpenChange={(open) => {
                        cancelHover();
                        if (open) pressedDate.current = date;
                        setOpenDay(open ? { date, mode: "press" } : null);
                      }}
                    >
                      <Popover.Trigger asChild>
                        <button
                          type="button"
                          id={"day-" + date}
                          aria-label={fullDate + ", " + status}
                          aria-current={isToday ? "date" : undefined}
                          className={"calendar-day tap-control grid min-h-11 w-full cursor-pointer content-center justify-items-center gap-0.5 font-semibold sm:min-h-16 " + style.color}
                          onPointerEnter={(event) => showOnHover(date, event.pointerType)}
                          onPointerLeave={(event) => hideOnLeave(event.pointerType)}
                          onClick={(event) => {
                            if (!isOpen || openDay.mode !== "hover") return;
                            event.preventDefault();
                            cancelHover();
                            pressedDate.current = date;
                            setOpenDay({ date, mode: "press" });
                            if (event.detail === 0) panelRef.current?.focus();
                          }}
                        >
                          <time dateTime={date} aria-hidden="true" className={isToday ? "leading-none underline underline-offset-2" : "leading-none"}>
                            {dayNumber}
                          </time>
                          <span aria-hidden="true" className="text-xs leading-none">{style.mark}</span>
                        </button>
                      </Popover.Trigger>
                      <Popover.Portal>
                        <Popover.Content
                          aria-labelledby={panelId + "-heading"}
                          ref={panelRef}
                          sideOffset={4}
                          collisionPadding={12}
                          className="z-50 w-64 max-w-[var(--radix-popover-content-available-width)] rounded-xl border border-line bg-white p-3 text-sm text-ink shadow-lg"
                          onOpenAutoFocus={(event) => {
                            if (openDay?.mode === "hover") event.preventDefault();
                          }}
                          onCloseAutoFocus={(event) => {
                            if (pressedDate.current !== date) event.preventDefault();
                          }}
                          onPointerEnter={(event) => {
                            if (event.pointerType === "mouse") cancelHover();
                          }}
                          onPointerLeave={(event) => hideOnLeave(event.pointerType)}
                        >
                          <h4 id={panelId + "-heading"} className="mb-2 font-semibold">{fullDate}</h4>
                          <ul className="space-y-1.5">
                            {ROOM_NUMBERS.map((room) => {
                              const roomStatus = rooms?.[room] ?? "Availability unknown";
                              return (
                                <li key={room} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                                  <span>{room === BIG_ROOM_NUMBER ? "Room 5 (big room)" : "Room " + room}</span>
                                  {roomStatus === "Available" ? (
                                    <button
                                      type="button"
                                      aria-label={`Available for Room ${room}`}
                                      aria-haspopup="dialog"
                                      className="tap-control min-h-10 cursor-pointer rounded-full bg-lagoon px-4 text-sm font-semibold text-white hover:bg-ink"
                                      onClick={() => {
                                        cancelHover();
                                        pressedDate.current = null;
                                        setOpenDay(null);
                                        setInquiry({ date, room });
                                      }}
                                    >
                                      Available
                                    </button>
                                  ) : (
                                    <span className={"rounded-md border border-line px-2 py-0.5 text-xs font-medium " + roomStyles[roomStatus]}>
                                      {roomStatus}
                                    </span>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </Popover.Content>
                      </Popover.Portal>
                    </Popover.Root>
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ul aria-label="Availability legend" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink sm:text-sm">
        {Object.entries(dayStyles).map(([status, style]) => (
          <li key={status} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={"grid size-4 place-items-center rounded-sm border border-line text-xs leading-none " + style.color}
            >
              {style.mark}
            </span>
            {status}
          </li>
        ))}
      </ul>

      {inquiry && (
        <BookingInquiryDialog
          {...inquiry}
          onDismiss={() => setInquiry(null)}
        />
      )}
    </div>
  );
}

type BookingInquiryProps = { date: string; room: string; onDismiss: () => void };

function BookingInquiryDialog({ date, room, onDismiss }: BookingInquiryProps) {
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
            document.getElementById("day-" + date)?.focus();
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
