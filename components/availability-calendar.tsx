"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  dateFromKey,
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
  weekday: "short",
  month: "long",
  day: "numeric",
});
const weekdayFormatter = new Intl.DateTimeFormat("en-PH", {
  timeZone: "UTC",
  weekday: "short",
});

const statusStyles = {
  Available: { color: "bg-white text-ink", mark: "" },
  Booked: { color: "bg-blue-200 text-blue-950", mark: "•" },
  Unavailable: { color: "bg-red-200 text-red-950", mark: "×" },
  "Availability unknown": { color: "bg-slate-200 text-slate-700", mark: "–" },
};

const arrowClassName =
  "calendar-arrow tap-control grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-lagoon aria-disabled:opacity-40";
const roomHeaderClassName =
  "sticky left-0 z-10 min-w-16 border-r border-line bg-paper text-center font-semibold text-ink";

type CalendarProps = {
  window: Pick<ReturnType<typeof getAvailabilityWindow>, "start" | "end" | "months">;
  availability: AvailabilityByDate;
};

export function AvailabilityCalendar({ window: { start, end, months }, availability }: CalendarProps) {
  const [monthIndex, setMonthIndex] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const todayHeading = useRef<HTMLTableCellElement>(null);
  const roomHeading = useRef<HTMLTableCellElement>(null);
  const dates = getMonthDates(months[monthIndex]);
  const monthLabel = monthFormatter.format(dateFromKey(dates[0]));
  const canGoBack = monthIndex > 0;
  const canGoForward = monthIndex < months.length - 1;

  useLayoutEffect(() => {
    const container = scroller.current;
    if (!container) return;

    const today = todayHeading.current;
    const room = roomHeading.current;
    container.scrollLeft = today && room ? today.offsetLeft - room.offsetWidth : 0;
  }, [monthIndex]);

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
            onClick={() => canGoBack && setMonthIndex(monthIndex - 1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={arrowClassName}
            aria-label="Next month"
            aria-controls="availability-table"
            aria-disabled={!canGoForward}
            onClick={() => canGoForward && setMonthIndex(monthIndex + 1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p id="availability-scroll-help" className="mt-2 mb-2 text-xs text-muted-ink sm:text-sm">
        Scroll sideways to see more dates.
      </p>

      <div className="availability-grid">
        <Table
          id="availability-table"
          className="border-separate border-spacing-0 tabular-nums"
          containerProps={{
            ref: scroller,
            role: "region",
            "aria-label": "Scrollable room availability",
            "aria-describedby": "availability-scroll-help",
            tabIndex: 0,
            className: "availability-scroll rounded-xl border border-line bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lagoon",
          }}
          aria-labelledby="availability-month"
        >
          <TableHeader>
            <TableRow>
              <TableHead scope="col" ref={roomHeading} className={`${roomHeaderClassName} border-b`}>
                Room
              </TableHead>
              {dates.map((date) => {
                const day = dateFromKey(date);
                const isToday = date === start;
                return (
                  <TableHead
                    key={date}
                    scope="col"
                    ref={isToday ? todayHeading : undefined}
                    className={`min-w-11 border-r border-b border-line px-0 py-1.5 text-center last:border-r-0 ${
                      isToday ? "bg-lagoon text-white" : "bg-paper text-muted-ink"
                    }`}
                  >
                    <time dateTime={date} aria-current={isToday ? "date" : undefined}>
                      <span className="sr-only">{dateFormatter.format(day)}{isToday ? ", today" : ""}</span>
                      <span aria-hidden="true" className="block text-[0.625rem] leading-4 uppercase">
                        {weekdayFormatter.format(day)}
                      </span>
                      <span aria-hidden="true" className="block text-sm leading-5 font-semibold">
                        {day.getUTCDate()}
                      </span>
                    </time>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROOM_NUMBERS.map((room) => (
              <TableRow key={room} className="[&:not(:last-child)>*]:border-b">
                <TableHead scope="row" className={roomHeaderClassName}>
                  <span className="sr-only">Room </span>{room}
                </TableHead>
                {dates.map((date) => {
                  const status = date < start || date > end
                    ? null
                    : availability[date]?.[room] ?? "Availability unknown";
                  const style = status ? statusStyles[status] : null;
                  return (
                    <TableCell
                      key={date}
                      className={`h-10 border-r border-line p-0 text-center text-base last:border-r-0 ${style?.color ?? "bg-paper"}`}
                    >
                      <span className="sr-only">{status ?? "Outside the availability window"}</span>
                      <span aria-hidden="true">{style?.mark}</span>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul aria-label="Availability legend" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink sm:text-sm">
        {Object.entries(statusStyles).map(([status, style]) => (
          <li key={status} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`grid size-4 place-items-center rounded-sm border border-line text-xs leading-none ${style.color}`}
            >
              {style.mark}
            </span>
            {status}
          </li>
        ))}
      </ul>
    </div>
  );
}
