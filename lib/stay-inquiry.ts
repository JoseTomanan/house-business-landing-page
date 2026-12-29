import {
  ROOM_1_NIGHTLY_RATE,
  ROOM_2_NIGHTLY_RATE,
  ROOM_3_NIGHTLY_RATE,
  ROOM_4_NIGHTLY_RATE,
  ROOM_5_NIGHTLY_RATE,
} from "@/constants";
import type { RoomNumber } from "./availability";

const rates = {
  1: ROOM_1_NIGHTLY_RATE,
  2: ROOM_2_NIGHTLY_RATE,
  3: ROOM_3_NIGHTLY_RATE,
  4: ROOM_4_NIGHTLY_RATE,
  5: ROOM_5_NIGHTLY_RATE,
};

export function getEstimatedRoomTotal(room: RoomNumber, nights: number) {
  return rates[room] * nights;
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", month: "long", day: "numeric", year: "numeric",
});

export function formatStayDate(key: string) {
  return dateFormat.format(new Date(key + "T00:00:00Z"));
}

export function buildStayInquiry(checkIn: string, checkout: string, room?: RoomNumber | "–") {
  const from = formatStayDate(checkIn);
  const to = formatStayDate(checkout);
  const dates = checkIn.slice(0, 4) === checkout.slice(0, 4) ? from.split(",")[0] : from;
  return room
    ? `I want to book Room ${room} from ${dates} to ${to}.`
    : `Is a room available from ${dates} to ${to}?`;
}
