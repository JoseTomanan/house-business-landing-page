"use client";

import { ChevronDown, ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import { Popover } from "radix-ui";
import { MESSENGER_URL } from "@/constants";
import { useEffect, useRef, useState } from "react";
import { StayDetailsDialog } from "./stay-details-dialog";
import type { useAvailability } from "./use-availability";
import { BookingInquiryDialog } from "@/components/booking-inquiry-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  BIG_ROOM_NUMBER,
  dateFromKey,
  getDayAvailability,
  getStayAvailability,
  type Stay,
  ROOM_NUMBERS,
  type RoomNight,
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

const bookingMark = <Pencil size={12} aria-hidden="true" className="pointer-events-none opacity-50" />;

const dayStyles = {
  "All rooms available": { color: "bg-white text-ink", mark: bookingMark },
  "Some rooms available": { color: "bg-white text-ink", mark: bookingMark },
  "Big room only": { color: "bg-gray-200 text-gray-800", mark: "•" },
  "No rooms available": { color: "bg-red-200 text-red-950", mark: "×" },
  "Availability unknown": { color: "bg-slate-50 text-slate-600", mark: "?" },
};

const roomStatusClassName =
  "inline-flex items-center rounded-full px-2 py-1 text-sm font-semibold";

// Use half the row gap on each side so adjacent tap targets don't overlap.
const bookNowClassName =
  roomStatusClassName +
  " tap-control relative cursor-pointer gap-1 bg-lagoon text-white hover:bg-ink active:bg-ink" +
  " pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1";

const roomStyles = {
  Booked: "border border-dashed border-blue-400 text-blue-950",
  Unavailable: "min-h-10 bg-red-200 text-red-950",
  "Availability unknown": "min-h-10 bg-slate-100 text-slate-700",
};

const arrowClassName =
  "calendar-arrow tap-control grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-lagoon aria-disabled:opacity-40";

// Reserve the maximum number of weeks, including while availability loads.
const weeksPerMonth = 6;
const dayHeight = "min-h-11 sm:min-h-16";

const stayStyles = {
  "All rooms available": dayStyles["All rooms available"],
  "Some rooms available": dayStyles["Some rooms available"],
  "Room switch required": { color: "bg-yellow-100 text-yellow-950", mark: "⇄" },
  "Big room only": dayStyles["Big room only"],
  "No match": dayStyles["No rooms available"],
  "Availability unknown": dayStyles["Availability unknown"],
  "Can’t check full stay": { color: "bg-slate-100 text-slate-700", mark: "–" },
};

type OpenDay = { date: string; mode: "hover" | "press" };

function dayButtonId(date: string) {
  return "day-" + date;
}

type CalendarProps = {
  calendar: ReturnType<typeof useAvailability>;
  nights: number | null;
  onEdit: () => void;
};

export function AvailabilityCalendar({ calendar, nights, onEdit }: CalendarProps) {
  const {
    data, ready, failed, retry, months, monthIndex, dates, firstDay, canGoBack, canGoForward, setLoadAhead,
  } = calendar;
  const leadingDays = firstDay?.getUTCDay() ?? 0;
  const weekCount = Math.ceil((leadingDays + dates.length) / 7);
  const [selection, setSelection] = useState<Stay | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [openDay, setOpenDay] = useState<OpenDay | null>(null);
  const [inquiry, setInquiry] = useState<(RoomNight & { pointerEntry: boolean }) | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pressedDate = useRef<string>(null);

  // Recompute each check-in separately, including starts that overlap another stay.
  const stays = new Map<string, Stay>();
  if (data && nights) {
    for (const date of dates) {
      if (date >= data.window.start && date <= data.window.end) {
        stays.set(date, getStayAvailability(date, nights, data));
      }
    }
  }
  const results = [...stays.values()];
  const pending = results.some((stay) => stay.status === "Loading");
  const empty = results.length > 0 && !pending && results.every(
    (stay) => !stay.rooms.length && stay.status !== "Room switch required",
  );

  useEffect(() => {
    if (pending) setLoadAhead(true);
  }, [pending, setLoadAhead]);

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
    cancelHover();
    setOpenDay(null);
    calendar.changeMonth(nextMonth);
  }

  return (
    <div className="relative mt-4">
      <div className="flex items-center justify-between gap-2">
        <div className="relative flex min-h-11 items-center gap-1 rounded-md has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lagoon has-[:active]:bg-tide">
          <h3
            id="availability-month"
            aria-live="polite"
            aria-atomic="true"
            className="flex min-h-lh flex-1 items-center font-semibold tracking-tight min-[360px]:text-xl sm:text-2xl"
          >
            {firstDay ? monthFormatter.format(firstDay) : (
              <span aria-hidden="true" className="h-5 w-36 rounded-md bg-line" />
            )}
          </h3>
          {months.length > 1 && (
            <>
              <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-lagoon" />
              <select
                aria-label="Choose month"
                aria-controls="availability-table"
                className="tap-control absolute inset-0 size-full cursor-pointer appearance-none text-base opacity-0"
                value={monthIndex}
                onChange={(event) => changeMonth(Number(event.target.value))}
              >
                {months.map((month, index) => (
                  <option key={month} value={index}>
                    {monthFormatter.format(dateFromKey(month + "-01"))}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className={arrowClassName}
            aria-label="Previous month"
            aria-controls="availability-table"
            aria-disabled={!canGoBack}
            disabled={!data}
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
            disabled={!data}
            onClick={() => changeMonth(monthIndex + 1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <Table
        id="availability-table"
        aria-hidden={!ready}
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
          {Array.from({ length: weeksPerMonth }, (_, week) => (
            <TableRow
              key={week}
              aria-hidden={week >= weekCount}
              className={
                ready && week >= weekCount
                  ? "border-b border-transparent bg-line last:border-b-0 [&>td]:border-r-0"
                  : "border-b border-line last:border-b-0"
              }
            >
              {weekdays.map((weekday, dayIndex) => {
                const date = dates[week * 7 + dayIndex - leadingDays];
                const cellClassName = "border-r border-line p-0 text-center last:border-r-0";
                if (!data || !ready || !date) {
                  return (
                    <TableCell key={weekday} className={cellClassName}>
                      <div className={dayHeight + " grid place-items-center"}>
                        {!ready && <span className="size-5 rounded-md bg-line" />}
                      </div>
                    </TableCell>
                  );
                }

                const day = dateFromKey(date);
                const dayNumber = day.getUTCDate();
                const fullDate = dateFormatter.format(day);
                const { start, end } = data.window;
                const isToday = date === start;
                if (date < start || date > end) {
                  return (
                    <TableCell key={weekday} className={cellClassName}>
                      <time dateTime={date} className={dayHeight + " grid place-items-center text-muted-ink"}>
                        <span aria-hidden="true">{dayNumber}</span>
                        <span className="sr-only">{fullDate}, outside the availability window</span>
                      </time>
                    </TableCell>
                  );
                }

                const stay = stays.get(date);
                if (stay) {
                  const loading = stay.status === "Loading";
                  const style = loading ? { color: "bg-paper text-muted-ink", mark: "…" } : stayStyles[stay.status];
                  const highlighted = selection && selection.rooms.length > 0
                    && date >= selection.checkIn && date < selection.checkout;
                  const label = loading && failed ? "Couldn’t load availability" : stay.status;
                  return (
                    <TableCell key={weekday} className={cellClassName}>
                      <button
                        type="button"
                        id={dayButtonId(date)}
                        aria-label={fullDate + ", " + label + (highlighted ? ", selected night" : "")}
                        aria-current={isToday ? "date" : undefined}
                        aria-haspopup={loading ? undefined : "dialog"}
                        disabled={loading}
                        className={dayHeight + " calendar-day tap-control grid w-full cursor-pointer content-center justify-items-center gap-0.5 font-semibold disabled:cursor-wait " +
                          (highlighted ? "bg-lagoon text-white" : style.color)}
                        onClick={() => {
                          setSelection(stay);
                          setDetailsOpen(true);
                        }}
                      >
                        <time dateTime={date} aria-hidden="true" className={isToday ? "underline underline-offset-2" : ""}>
                          {dayNumber}
                        </time>
                        <span aria-hidden="true" className="text-xs leading-none">{style.mark}</span>
                      </button>
                    </TableCell>
                  );
                }

                const rooms = data.availability[date];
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
                          id={dayButtonId(date)}
                          aria-label={fullDate + ", " + status}
                          aria-current={isToday ? "date" : undefined}
                          className={dayHeight + " calendar-day tap-control grid w-full cursor-pointer content-center justify-items-center gap-0.5 font-semibold " + style.color}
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
                          className="z-50 w-68 max-w-[var(--radix-popover-content-available-width)] rounded-xl border border-line bg-white p-3 text-sm text-ink shadow-lg"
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
                          <ul className="space-y-1.5 pointer-coarse:space-y-2">
                            {ROOM_NUMBERS.map((room) => {
                              const roomStatus = rooms?.[room] ?? "Availability unknown";
                              return (
                                <li key={room} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                                  <span>{room === BIG_ROOM_NUMBER ? "Room 5 (big room)" : "Room " + room}</span>
                                  {roomStatus === "Available" ? (
                                    <button
                                      type="button"
                                      aria-label={`Book now for Room ${room}`}
                                      aria-haspopup="dialog"
                                      className={bookNowClassName}
                                      onClick={(event) => {
                                        cancelHover();
                                        pressedDate.current = null;
                                        setOpenDay(null);
                                        setInquiry({ date, room, pointerEntry: event.detail > 0 });
                                      }}
                                    >
                                      <Pencil size={14} aria-hidden="true" />
                                      Book now
                                    </button>
                                  ) : (
                                    <span className={roomStatusClassName + " " + roomStyles[roomStatus]}>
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

      {(!ready || pending) && (
        <div role="status" className={failed ? "mt-3 text-sm text-muted-ink" : "sr-only"}>
          {failed ? (
            <>
              <p>Availability couldn’t load.</p>
              <a className="tap-control mr-3 inline-flex min-h-11 items-center underline" href={MESSENGER_URL} target="_blank" rel="noopener noreferrer">
                Message us on Facebook
              </a>
              <button
                type="button"
                className="tap-control mt-2 min-h-11 rounded-full bg-lagoon px-5 font-semibold text-white active:bg-ink"
                onClick={retry}
              >
                Try again
              </button>
            </>
          ) : "Loading availability…"}
        </div>
      )}

      {empty && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p role="status">No confirmed matches for this month.</p>
          {canGoForward && (
            <button
              type="button"
              className="tap-control min-h-11 rounded-full bg-lagoon px-5 font-semibold text-white active:bg-ink"
              onClick={() => changeMonth(monthIndex + 1)}
            >
              Try {monthFormatter.format(dateFromKey(months[monthIndex + 1] + "-01"))}
            </button>
          )}
        </div>
      )}

      <ul aria-label="Availability legend" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink sm:text-sm">
        {Object.entries(nights ? stayStyles : dayStyles).map(([status, style]) => {
          if (status === "All rooms available") return null;
          if (status === "Room switch required" && nights === 1) return null;
          return (
            <li key={status} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={"grid size-4 place-items-center rounded-sm border border-line text-xs leading-none " + style.color}
              >
                {style.mark}
              </span>
              {status === "Some rooms available" ? "Rooms available" : status}
            </li>
          );
        })}
      </ul>

      {nights && (
        <button type="button" onClick={onEdit} className="tap-control mt-3 min-h-11 rounded-full border border-line px-5 font-semibold text-lagoon active:bg-tide">
          Edit nights
        </button>
      )}

      {detailsOpen && selection && nights && (
        <StayDetailsDialog
          stay={selection}
          nights={nights}
          onDismiss={() => setDetailsOpen(false)}
          onReturnFocus={() => document.getElementById(dayButtonId(selection.checkIn))?.focus()}
        />
      )}

      {inquiry && (
        <BookingInquiryDialog
          selection={inquiry}
          pointerEntry={inquiry.pointerEntry}
          onDismiss={() => setInquiry(null)}
          onReturnFocus={() => document.getElementById(dayButtonId(inquiry.date))?.focus()}
        />
      )}
    </div>
  );
}
