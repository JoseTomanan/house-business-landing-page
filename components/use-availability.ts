import { useEffect, useRef, useState } from "react";
import { dateFromKey, getManilaDate, getMonthDates, type AvailabilityData } from "@/lib/availability";

const staged = process.env.NEXT_PUBLIC_STAGED_AVAILABILITY === "true";
const initialUrl = staged ? "/api/availability?range=initial" : "/api/availability";

export function useAvailability() {
  const container = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<AvailabilityData | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [visible, setVisible] = useState(false);
  const [loadAhead, setLoadAhead] = useState(false);
  const recovering = useRef(false);

  useEffect(() => {
    if (!container.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setVisible(true);
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  const months = data?.window.months ?? [];
  const monthIndex = Math.max(0, months.indexOf(selectedMonth));
  const complete = data && (!data.range || data.range.end === data.window.end);
  const ready = data && (!data.range || months[monthIndex] <= data.range.end.slice(0, 7));

  useEffect(() => {
    if (!visible || failed || complete || (data && !loadAhead)) return;
    const controller = new AbortController();
    const { signal } = controller;

    // A range derived before midnight may still be legal in the new window.
    // Refresh once even when the server accepted it, so two snapshots never mix.
    function refreshWindow() {
      if (recovering.current) throw new Error("Availability window changed twice");
      recovering.current = true;
      setData(null);
    }

    async function load() {
      try {
        const remainder = data && { start: data.window.months[2] + "-01", end: data.window.end };
        const url = remainder ? "/api/availability?" + new URLSearchParams(remainder) : initialUrl;
        const response = await fetch(url, { signal, cache: "no-store" });
        if (signal.aborted) return;
        if (data && response.status === 400) return refreshWindow();
        if (!response.ok) throw new Error("Availability request failed");

        const result: AvailabilityData = await response.json();
        if (signal.aborted) return;
        if (data && remainder) {
          if (result.window.start !== data.window.start || result.window.end !== data.window.end) {
            return refreshWindow();
          }
          if (result.range?.start !== remainder.start || result.range.end !== remainder.end) {
            throw new Error("Unexpected availability range");
          }
          setData({
            window: data.window,
            range: { start: data.window.start, end: result.range.end },
            availability: { ...data.availability, ...result.availability },
          });
          return;
        }

        if (staged && (result.range?.start !== result.window.start
            || result.range.end !== getMonthDates(result.window.months[1]).at(-1))) {
          throw new Error("Unexpected initial range");
        }
        setData(result);
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    }

    load();
    return () => controller.abort();
  }, [visible, failed, complete, data, loadAhead]);

  const shownMonth = months[monthIndex] ?? selectedMonth;
  const dates = shownMonth ? getMonthDates(shownMonth) : [];
  const firstDay = shownMonth ? dateFromKey(shownMonth + "-01") : null;
  const canGoBack = monthIndex > 0;
  const canGoForward = monthIndex < months.length - 1;

  function retry() {
    recovering.current = false;
    setFailed(false);
  }

  function openCalendar() {
    setVisible(true);
    if (data && getManilaDate(new Date()) !== data.window.start) {
      setData(null);
      retry();
      setLoadAhead(monthIndex > 0);
    }
  }

  function changeMonth(nextMonth: number) {
    if (nextMonth < 0 || nextMonth >= months.length) return;
    setSelectedMonth(months[nextMonth]);
    if (data && getManilaDate(new Date()) !== data.window.start) {
      setData(null);
      setFailed(false);
      setLoadAhead(nextMonth > 0);
      recovering.current = true;
    } else if (nextMonth > 0 && !complete) {
      setLoadAhead(true);
    }
  }

  return {
    container, openCalendar, setLoadAhead, data, failed, retry, months, monthIndex, ready,
    dates, firstDay, canGoBack, canGoForward, changeMonth,
  };
}
