import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const script = readFileSync(new URL("../clasp/Availability.gs", import.meta.url), "utf8");
const header = ["Date", 1, 2, 3, 4, 5];
const unknown = { "1": null, "2": null, "3": null, "4": null, "5": null };

function getFeed(readValues) {
  const calls = [];
  const response = runInNewContext(`${script}\ndoGet();`, {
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
          get(id, range, { valueRenderOption, dateTimeRenderOption }) {
            calls.push([id, range, valueRenderOption, dateTimeRenderOption]);
            return { values: readValues() };
          },
        },
      },
    },
    Utilities: {
      formatDate(date, timezone, format) {
        calls.push([timezone, format]);
        return "2024-01-31";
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
    ["public-workbook", "MASTER!A1:F", "UNFORMATTED_VALUE", "FORMATTED_STRING"],
    ["Asia/Manila", "yyyy-MM-dd"],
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
