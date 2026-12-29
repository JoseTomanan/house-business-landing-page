import assert from "node:assert/strict";
import test from "node:test";
import { getStayAvailability, getRequestedNights, getAvailabilityWindow, getDayAvailability, getMonthDates, parseAvailability } from "../lib/availability.ts";

const free = { 1: "Available", 2: "Available", 3: "Available", 4: "Available", 5: "Available" };
const blocked = { 1: "Booked", 2: "Unavailable", 3: "Booked", 4: "Booked", 5: "Unavailable" };

function search(availability, nights = 2, checkIn = "2027-12-31") {
  const window = getAvailabilityWindow(new Date("2027-12-31T00:00:00Z"));
  return getStayAvailability(checkIn, nights, { window, availability });
}

test("each arrival checks the same room independently and excludes checkout", () => {
  const availability = {
    "2027-12-31": { ...blocked, 1: "Available" },
    "2028-01-01": { ...blocked, 2: "Available" },
    "2028-01-02": free,
    "2028-01-03": blocked,
  };
  assert.equal(search(availability).status, "Room switch required");
  assert.deepEqual(search(availability).rooms, []);
  assert.deepEqual(search(availability, 2, "2028-01-01").rooms, ["2"]);
  assert.equal(search(availability, 2, "2028-01-01").checkout, "2028-01-03");
  assert.equal(search(availability, 3, "2028-01-02").status, "No match");
  for (const [date, rooms] of Object.entries(availability)) {
    const single = getDayAvailability(rooms);
    assert.equal(search(availability, 1, date).status, single === "No rooms available" ? "No match" : single);
  }
});

test("a switch requires confirmed nightly coverage and no possible same-room stay", () => {
  const availability = {
    "2027-12-31": { ...blocked, 1: "Available", 3: undefined },
    "2028-01-01": { ...blocked, 2: "Available", 3: "Available" },
    "2028-01-02": { ...blocked, 5: "Available" },
  };
  assert.equal(search(availability).status, "Availability unknown");
  assert.equal(search(availability, 3).status, "Room switch required");
  delete availability["2028-01-01"];
  assert.equal(search(availability, 3).status, "No match");
});

test("a known block outweighs gaps and only verified rooms can be selected", () => {
  const availability = {
    "2027-12-31": { ...blocked, 1: undefined, 5: "Available" },
    "2028-01-01": free,
  };
  assert.equal(search(availability).status, "Some rooms available");
  assert.deepEqual(search(availability).rooms, ["5"]);
  availability["2028-01-01"] = { ...free, 1: "Unavailable" };
  assert.equal(search(availability).status, "Big room only");
  delete availability["2028-01-01"];
  assert.equal(search(availability).status, "Availability unknown");
  availability["2027-12-31"] = blocked;
  assert.equal(search(availability).status, "No match");
});

test("coverage, leap day and last possible checkout are independent of missing statuses", () => {
  const { nights, ...window } = getAvailabilityWindow(new Date("2027-12-31T00:00:00Z"));
  const availability = Object.fromEntries(nights.map((key) => [key, free]));
  const data = { window, availability };
  assert.equal(getStayAvailability("2028-02-28", 2, data).checkout, "2028-03-01");
  assert.equal(getStayAvailability(window.start, 365, data).status, "All rooms available");
  assert.equal(getStayAvailability(window.end, 1, data).checkout, "2028-12-30");
  assert.equal(getStayAvailability(window.end, 2, data).status, "Can’t check full stay");
  const partial = { ...data, range: { start: window.start, end: "2028-01-31" } };
  assert.equal(getStayAvailability(window.start, 32, partial).status, "All rooms available");
  assert.equal(getStayAvailability(window.start, 33, partial).status, "Loading");
  assert.equal(getStayAvailability("2028-12-29", 3, partial).status, "Can’t check full stay");
});

test("the property's window rolls at midnight in Manila", () => {
  const beforeMidnight = getAvailabilityWindow(new Date("2026-01-31T15:59:59.999Z"));
  const afterMidnight = getAvailabilityWindow(new Date("2026-01-31T16:00:00Z"));

  assert.equal(beforeMidnight.start, "2026-01-31");
  assert.equal(afterMidnight.start, "2026-02-01");
  assert.equal(beforeMidnight.months[0], "2026-01");
  assert.equal(afterMidnight.months[0], "2026-02");
});

test("the window contains 365 nights inclusive and only months it intersects", () => {
  const { nights, start, end, months } = getAvailabilityWindow(new Date("2024-01-30T16:00:00Z"));

  assert.equal(start, "2024-01-31");
  assert.equal(end, "2025-01-29");
  assert.equal(nights.length, 365);
  assert.equal(new Set(nights).size, 365);
  assert.deepEqual(nights.slice(0, 2), ["2024-01-31", "2024-02-01"]);
  assert.deepEqual(nights.slice(-2), ["2025-01-28", "2025-01-29"]);
  assert.ok(nights.includes("2024-02-29"));
  assert.deepEqual(months, [
    "2024-01", "2024-02", "2024-03", "2024-04", "2024-05", "2024-06",
    "2024-07", "2024-08", "2024-09", "2024-10", "2024-11", "2024-12",
    "2025-01",
  ]);
});

test("the grid retains every calendar date in a partially covered month", () => {
  const february = getMonthDates("2024-02");
  assert.equal(february.length, 29);
  assert.equal(february[0], "2024-02-01");
  assert.equal(february.at(-1), "2024-02-29");
});

test("day availability distinguishes standard rooms, the big room, and missing statuses", () => {
  const closed = { 1: "Booked", 2: "Unavailable", 3: "Booked", 4: "Booked", 5: "Unavailable" };
  const open = { 1: "Available", 2: "Available", 3: "Available", 4: "Available", 5: "Available" };
  assert.equal(getDayAvailability(open), "All rooms available");
  assert.equal(getDayAvailability({ 2: "Available" }), "Some rooms available");
  assert.equal(getDayAvailability({ ...closed, 5: "Available" }), "Big room only");
  assert.equal(getDayAvailability({ ...closed, 4: "Available", 5: "Available" }), "Some rooms available");
  assert.equal(getDayAvailability(closed), "No rooms available");
  assert.equal(getDayAvailability({ ...closed, 5: null }), "Availability unknown");
  assert.equal(getDayAvailability({ ...closed, 4: undefined, 5: "Available" }), "Availability unknown");
  assert.equal(getDayAvailability(), "Availability unknown");
});

test("the calendar keeps only published room statuses and treats gaps as unknown", () => {
  const nights = ["2026-12-24", "2026-12-25"];
  const rooms = { 1: "Available", 2: "Booked", 3: "Unavailable", 4: null, extra: "ignored" };
  const result = parseAvailability({ dates: [{ date: nights[0], rooms }] }, nights);
  assert.deepEqual(result, { "2026-12-24": { 1: "Available", 2: "Booked", 3: "Unavailable" } });
  assert.equal(getDayAvailability(result[nights[1]]), "Availability unknown");
});

test("the calendar rejects failed, malformed, duplicate and out-of-window data", () => {
  const night = "2026-12-24";
  const entry = { date: night, rooms: { 1: "Booked" } };
  for (const feed of [
    { error: "Availability unavailable." },
    { dates: [] },
    { dates: [entry, entry] },
    { dates: [{ date: night, rooms: { 1: "Pending" } }] },
    { dates: [{ date: night, rooms: null }] },
    { dates: [{ ...entry, date: "2026-12-23" }] },
  ]) {
    assert.throws(() => parseAvailability(feed, [night]));
  }
});

test("the initial request ends before month three across leap day and New Year", () => {
  for (const [instant, start, end, next] of [
    ["2024-01-31T15:59:59Z", "2024-01-31", "2024-02-29", "2024-03-01"],
    ["2024-01-31T16:00:00Z", "2024-02-01", "2024-03-31", "2024-04-01"],
    ["2026-12-25T00:00:00Z", "2026-12-25", "2027-01-31", "2027-02-01"],
  ]) {
    const window = getAvailabilityWindow(new Date(instant));
    const initial = getRequestedNights(window, new URLSearchParams("range=initial"));
    assert.equal(initial[0], start);
    assert.equal(initial.at(-1), end);
    const rest = getRequestedNights(window, new URLSearchParams({ start: next, end: window.end }));
    assert.deepEqual([...initial, ...rest], window.nights);
  }
});
