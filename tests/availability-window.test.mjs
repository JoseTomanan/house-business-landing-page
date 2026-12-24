import assert from "node:assert/strict";
import test from "node:test";
import { getAvailabilityWindow, getDayAvailability, getMonthDates } from "../lib/availability.ts";

test("the property's window rolls at midnight in Manila", () => {
  const beforeMidnight = getAvailabilityWindow(new Date("2026-01-31T15:59:59.999Z"));
  const afterMidnight = getAvailabilityWindow(new Date("2026-01-31T16:00:00Z"));

  assert.equal(beforeMidnight.start, "2026-01-31");
  assert.equal(afterMidnight.start, "2026-02-01");
  assert.equal(beforeMidnight.months[0], "2026-01");
  assert.equal(afterMidnight.months[0], "2026-02");
});

test("the window contains 90 nights inclusive and only months it intersects", () => {
  const { nights, start, end, months } = getAvailabilityWindow(new Date("2024-01-30T16:00:00Z"));

  assert.equal(start, "2024-01-31");
  assert.equal(end, "2024-04-29");
  assert.equal(nights.length, 90);
  assert.equal(new Set(nights).size, 90);
  assert.deepEqual(nights.slice(0, 2), ["2024-01-31", "2024-02-01"]);
  assert.deepEqual(nights.slice(-2), ["2024-04-28", "2024-04-29"]);
  assert.ok(nights.includes("2024-02-29"));
  assert.deepEqual(months, ["2024-01", "2024-02", "2024-03", "2024-04"]);
});

test("the grid retains every calendar date in a partially covered month", () => {
  const february = getMonthDates("2024-02");
  assert.equal(february.length, 29);
  assert.equal(february[0], "2024-02-01");
  assert.equal(february.at(-1), "2024-02-29");
});

test("day availability distinguishes standard rooms, the big room, and missing statuses", () => {
  const closed = { 1: "Booked", 2: "Unavailable", 3: "Booked", 4: "Booked", 5: "Unavailable" };
  assert.equal(getDayAvailability({ 2: "Available" }), "Available");
  assert.equal(getDayAvailability({ ...closed, 5: "Available" }), "Big room only");
  assert.equal(getDayAvailability({ ...closed, 4: "Available", 5: "Available" }), "Available");
  assert.equal(getDayAvailability(closed), "No rooms available");
  assert.equal(getDayAvailability({ ...closed, 5: null }), "Availability unknown");
  assert.equal(getDayAvailability({ ...closed, 4: undefined, 5: "Available" }), "Availability unknown");
  assert.equal(getDayAvailability(), "Availability unknown");
});
