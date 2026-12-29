const WINDOW_NIGHTS = 365;

export const ROOM_NUMBERS = ["1", "2", "3", "4", "5"] as const;
export const BIG_ROOM_NUMBER = "5";

export type RoomNumber = (typeof ROOM_NUMBERS)[number];
type Status = "Available" | "Booked" | "Unavailable";
export type RoomNight = { date: string; room: RoomNumber };
export type AvailabilityByDate = Record<string, Partial<Record<RoomNumber, Status>>>;

export function getDayAvailability(rooms: AvailabilityByDate[string] = {}) {
  if (ROOM_NUMBERS.every((room) => rooms[room] === "Available")) return "All rooms available";

  const hasStandardRoom = ROOM_NUMBERS.some(
    (room) => room !== BIG_ROOM_NUMBER && rooms[room] === "Available",
  );

  if (hasStandardRoom) return "Some rooms available";
  if (ROOM_NUMBERS.some((room) => rooms[room] == null)) return "Availability unknown";
  if (rooms[BIG_ROOM_NUMBER] === "Available") return "Big room only";
  return "No rooms available";
}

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

function addNights(start: string, nights: number) {
  const date = dateFromKey(start);
  date.setUTCDate(date.getUTCDate() + nights);
  return dateKey(date);
}

export type AvailabilityData = {
  range?: { start: string; end: string };
  window: Pick<ReturnType<typeof getAvailabilityWindow>, "start" | "end" | "months">;
  availability: AvailabilityByDate;
};

export function getStayAvailability(checkIn: string, nights: number, data: AvailabilityData) {
  const checkout = addNights(checkIn, nights);
  const rooms: RoomNumber[] = [];
  const result = { checkIn, checkout, rooms };
  if (checkIn < data.window.start || checkout > addNights(data.window.end, 1)) {
    return { ...result, status: "Can’t check full stay" } as const;
  }
  if (data.range && (checkIn < data.range.start || checkout > addNights(data.range.end, 1))) {
    return { ...result, status: "Loading" } as const;
  }

  const cursor = dateFromKey(checkIn);
  const occupied = Array.from({ length: nights }, () => {
    const statuses = data.availability[dateKey(cursor)];
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    return statuses;
  });
  let unknown = false;
  for (const room of ROOM_NUMBERS) {
    if (occupied.some((day) => day?.[room] === "Booked" || day?.[room] === "Unavailable")) continue;
    if (occupied.some((day) => !day?.[room])) unknown = true;
    else rooms.push(room);
  }

  if (rooms.length === ROOM_NUMBERS.length) return { ...result, status: "All rooms available" } as const;
  if (!unknown && rooms.length === 1 && rooms[0] === BIG_ROOM_NUMBER) {
    return { ...result, status: "Big room only" } as const;
  }
  if (rooms.length) return { ...result, status: "Some rooms available" } as const;
  if (unknown) return { ...result, status: "Availability unknown" } as const;

  // Every room has a confirmed block. A switch works only if every night is covered.
  if (occupied.every((day) => ROOM_NUMBERS.some((room) => day?.[room] === "Available"))) {
    return { ...result, status: "Room switch required" } as const;
  }
  return { ...result, status: "No match" } as const;
}

export type Stay = ReturnType<typeof getStayAvailability>;

export function getManilaDate(now: Date) {
  const parts = manilaDate.formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

export function getAvailabilityWindow(now: Date) {
  // From here on, UTC arithmetic represents calendar dates, independent of the host timezone.
  const date = dateFromKey(getManilaDate(now));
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

export function getRequestedNights(
  { nights, months }: ReturnType<typeof getAvailabilityWindow>,
  query: URLSearchParams,
) {
  if (query.size === 0) return nights;
  if (query.size === 1 && query.get("range") === "initial") {
    return nights.filter((night) => night.slice(0, 7) < months[2]);
  }
  // Membership also rejects impossible dates and non-canonical spellings.
  const first = nights.indexOf(query.get("start") ?? "");
  const last = nights.indexOf(query.get("end") ?? "");
  if (query.size !== 2 || first < 0 || last < first) return null;
  return nights.slice(first, last + 1);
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

export function parseAvailability(feed: unknown, nights: string[]): AvailabilityByDate {
  if (!feed || typeof feed !== "object" || !("dates" in feed) || !Array.isArray(feed.dates)
      || "error" in feed || feed.dates.length === 0) {
    throw new Error("Invalid availability feed");
  }

  const availability: AvailabilityByDate = {};
  for (const entry of feed.dates) {
    if (!entry || !nights.includes(entry.date) || Object.hasOwn(availability, entry.date)
        || !entry.rooms || typeof entry.rooms !== "object" || Array.isArray(entry.rooms)) {
      throw new Error("Invalid availability date or rooms");
    }

    const rooms: AvailabilityByDate[string] = {};
    for (const room of ROOM_NUMBERS) {
      const status = entry.rooms[room];
      if (status == null) continue;
      if (status !== "Available" && status !== "Booked" && status !== "Unavailable") {
        throw new Error("Invalid room status");
      }
      rooms[room] = status;
    }
    availability[entry.date] = rooms;
  }
  return availability;
}
