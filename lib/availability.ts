const WINDOW_NIGHTS = 90;

export const ROOM_NUMBERS = ["1", "2", "3", "4", "5"] as const;

type RoomNumber = (typeof ROOM_NUMBERS)[number];
type Status = "Available" | "Booked" | "Unavailable";
export type AvailabilityByDate = Record<string, Partial<Record<RoomNumber, Status>>>;

const manilaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Manila",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dateFromKey(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function getAvailabilityWindow(now: Date) {
  const parts = manilaDate.formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  // From here on, UTC arithmetic represents calendar dates, independent of the host timezone.
  const date = dateFromKey(`${year}-${month}-${day}`);
  const nights = Array.from({ length: WINDOW_NIGHTS }, () => {
    const night = dateKey(date);
    date.setUTCDate(date.getUTCDate() + 1);
    return night;
  });

  return {
    nights,
    start: nights[0],
    end: nights[nights.length - 1],
    months: [...new Set(nights.map((night) => night.slice(0, 7)))],
  };
}

export function getMonthDates(month: string) {
  const cursor = dateFromKey(`${month}-01`);
  const monthNumber = cursor.getUTCMonth();
  const dates: string[] = [];
  while (cursor.getUTCMonth() === monthNumber) {
    dates.push(dateKey(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

export function getSampleAvailability(nights: string[]): AvailabilityByDate {
  return Object.fromEntries(nights.map((night, index) => {
    const rooms: AvailabilityByDate[string] = {};
    ROOM_NUMBERS.forEach((room, roomIndex) => {
      const position = (index + roomIndex * 5) % 19;
      if (position === 7) return;

      let status: Status = "Available";
      if (position >= 2 && position <= 5) status = "Booked";
      if (position === 12 || position === 13) status = "Unavailable";
      rooms[room] = status;
    });
    return [night, rooms];
  }));
}
