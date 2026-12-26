import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const script = readFileSync(new URL("../clasp/Availability.gs", import.meta.url), "utf8");
const header = ["Date", 1, 2, 3, 4, 5];
const unknown = { "1": null, "2": null, "3": null, "4": null, "5": null };

function getFeed(readValues, parameters = {}, today = "2024-01-31") {
  const calls = [];
  const response = runInNewContext(`${script}\ndoGet({ parameters });`, {
    parameters,
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty(key) {
          calls.push(key);
          return "public-workbook";
        },
      }),
    },
    Sheets: {
      Spreadsheets: {
        Values: {
          batchGet(id, { ranges, valueRenderOption, dateTimeRenderOption }) {
            calls.push([id, Array.from(ranges), valueRenderOption, dateTimeRenderOption]);
            return { valueRanges: ranges.map((range) => ({ values: readValues(range) })) };
          },
          get(id, range, { valueRenderOption, dateTimeRenderOption }) {
            calls.push([id, range, valueRenderOption, dateTimeRenderOption]);
            return { values: readValues(range) };
          },
        },
      },
    },
    Utilities: {
      formatDate(date, timezone, format) {
        calls.push([timezone, format]);
        return today;
      },
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput(text) {
        return { setMimeType: (mimeType) => ({ text, mimeType }) };
      },
    },
    console: { error() {} },
  });
  assert.equal(response.mimeType, "application/json");
  return { calls, body: JSON.parse(response.text) };
}

test("GET exposes only normalized Room Nights from the configured public range", () => {
  const { calls, body } = getFeed(() => [
    header,
    ["2024-01-30", "Booked"],
    ["2024-01-31", "Booked", "", "Available", "Unavailable"],
    [],
    ["2024-02-02", "Available"],
    ["2025-01-29", "", "Available"],
    ["2025-01-30", "Unavailable"],
  ]);

  assert.deepEqual(calls, [
    "PUBLIC_SPREADSHEET_ID",
    ["Asia/Manila", "yyyy-MM-dd"],
    ["public-workbook", "MASTER!A1:F", "UNFORMATTED_VALUE", "FORMATTED_STRING"],
  ]);
  assert.deepEqual(Object.keys(body), ["dates"]);
  assert.equal(body.dates.length, 365);
  assert.deepEqual(body.dates[0], {
    date: "2024-01-31",
    rooms: { ...unknown, "1": "Booked", "3": "Available", "4": "Unavailable" },
  });
  assert.deepEqual(body.dates[1], { date: "2024-02-01", rooms: unknown });
  assert.deepEqual(body.dates.at(-1), {
    date: "2025-01-29",
    rooms: { ...unknown, "2": "Available" },
  });
});

test("GET returns the same generic response for malformed data and a read failure", () => {
  const invalidFeeds = [
    () => [],
    () => [["Date", 1, 2, 3, 4, "Room 5"]],
    () => [header, ["2024-02-30", "Booked"]],
    () => [header, ["", "Booked"]],
    () => [header, ["2024-02-01", "Pending"]],
    () => [header, ["2024-02-01"], ["2024-02-01"]],
    () => { throw new Error("internal read failure"); },
  ];
  for (const readValues of invalidFeeds) {
    const { body } = getFeed(readValues);
    assert.deepEqual(body, { error: "Availability unavailable." });
  }
});

function readMaster(rows) {
  return (range) => {
    const [, first, last] = /^MASTER!A(\d+):F(\d*)$/.exec(range);
    return rows.slice(Number(first) - 1, last ? Number(last) : undefined);
  };
}

test("two bounded reads cover the same 365 Room Nights as the full MASTER read", () => {
  const rows = [header, ...Array.from({ length: 484 }, (_, i) => [
    new Date(Date.UTC(2026, 11, 25 + i)).toISOString().slice(0, 10),
    i % 2 ? "Available" : "", "Booked", "", "Unavailable", "Available",
  ])];
  const read = readMaster(rows);
  const today = "2026-12-25";
  const full = getFeed(read, {}, today);
  const initial = getFeed(read, { start: [today], end: ["2027-01-31"] }, today);
  const rest = getFeed(read, { start: ["2027-02-01"], end: ["2027-12-24"] }, today);
  const options = ["UNFORMATTED_VALUE", "FORMATTED_STRING"];
  assert.deepEqual(initial.calls, [
    "PUBLIC_SPREADSHEET_ID", ["Asia/Manila", "yyyy-MM-dd"],
    ["public-workbook", "MASTER!A1:F39", ...options], // 234 cells
  ]);
  assert.deepEqual(rest.calls, [
    "PUBLIC_SPREADSHEET_ID", ["Asia/Manila", "yyyy-MM-dd"],
    ["public-workbook", ["MASTER!A1:F1", "MASTER!A40:F366"], ...options], // 1,968 cells
  ]);
  assert.equal(initial.body.dates.length, 38);
  assert.equal(rest.body.dates.length, 327);
  assert.deepEqual([...initial.body.dates, ...rest.body.dates], full.body.dates);
});

test("invalid bounds fail before any Sheets request", () => {
  const start = ["2024-01-31"];
  const end = ["2024-02-29"];
  for (const parameters of [
    { start }, { end }, { range: ["initial"] }, { start, end, range: ["initial"] },
    { start: [...start, ...start], end }, { start, end: [...end, ...end] },
    { start: end, end: start }, { start: ["2024-01-30"], end },
    { start, end: ["2025-01-30"] }, { start, end: ["2024-02-30"] }, { start, end: [""] },
  ]) {
    const { calls, body } = getFeed(() => [header], parameters);
    assert.deepEqual(body, { error: "Availability unavailable." });
    assert.equal(calls.filter(([id]) => id === "public-workbook").length, 0);
  }
});

test("shifted, gapped, short and unordered rows fall back to the full validated read", () => {
  const yesterday = ["2024-01-30", "Unavailable"];
  const today = ["2024-01-31", "Booked"];
  const tomorrow = ["2024-02-01", "", "Available"];
  const later = ["2024-02-02", "Available"];
  for (const rows of [
    [yesterday, today, tomorrow, later], [today, [], later], [today, later],
    [today, tomorrow], [tomorrow, today, later], [today, today, later],
    [today, [], later, ["2024-02-03", "Pending"]],
  ]) {
    const read = readMaster([header, ...rows]);
    const full = getFeed(read, {}).body;
    const { calls, body } = getFeed(read, { start: [today[0]], end: [later[0]] });
    assert.deepEqual(calls.slice(2).map((call) => call[1]), ["MASTER!A1:F4", "MASTER!A1:F"]);
    assert.deepEqual(body, full.error ? full : { dates: full.dates.slice(0, 3) });
  }
});

test("a batched leap-day read validates its header, date and room statuses", () => {
  const bounds = { start: ["2024-02-29"], end: ["2024-02-29"] };
  const rows = [header, ...Array(29).fill([]), ["2024-02-29", "Booked"]];
  const result = getFeed(readMaster(rows), bounds);
  assert.deepEqual(result.body.dates, [{ date: "2024-02-29", rooms: { ...unknown, 1: "Booked" } }]);
  assert.deepEqual(result.calls.slice(2).map((call) => call[1]), [["MASTER!A1:F1", "MASTER!A31:F31"]]);
  const shifted = getFeed(readMaster([header, ["2024-01-30"], ...rows.slice(1)]), bounds);
  assert.deepEqual(shifted.body, result.body);
  assert.equal(shifted.calls.at(-1)[1], "MASTER!A1:F");
  for (const read of [
    readMaster([["Invalid"], ...rows.slice(1)]),
    readMaster([...rows.slice(0, -1), ["2024-02-29", "Pending"]]),
    () => { throw new Error("Sheets read failed"); },
  ]) {
    const { body, calls } = getFeed(read, bounds);
    assert.deepEqual(body, { error: "Availability unavailable." });
    assert.equal(calls.length, 3);
  }
});
