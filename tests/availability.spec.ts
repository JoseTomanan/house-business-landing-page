import { expect, test, type Page } from "@playwright/test";
import { MESSENGER_URL, VIBER_NUMBER, WHATSAPP_NUMBER } from "../constants";

const initial = {
  window: {
    start: "2026-12-31",
    end: "2027-12-30",
    months: [
      "2026-12", "2027-01", "2027-02", "2027-03", "2027-04", "2027-05",
      "2027-06", "2027-07", "2027-08", "2027-09", "2027-10", "2027-11", "2027-12",
    ],
  },
  availability: {
    "2026-12-31": { 1: "Unavailable" },
    "2027-01-01": { 1: "Available", 2: "Booked", 4: "Unavailable", 5: "Booked" },
  },
  range: { start: "2026-12-31", end: "2027-01-31" },
};
const rest = {
  window: initial.window,
  range: { start: "2027-02-01", end: initial.window.end },
  availability: { "2027-02-01": { 1: "Available" } },
};
const initialQuery = "?range=initial";
const restQuery = "?start=2027-02-01&end=2027-12-30";

async function delayRemainder(page: Page) {
  const requests: string[] = [];
  const delayed = Promise.withResolvers<void>();
  await page.route("**/api/availability*", async (route) => {
    const query = new URL(route.request().url()).search;
    requests.push(query);
    if (query === restQuery) await delayed.promise;
    await route.fulfill({ json: query === restQuery ? rest : initial });
  });

  return { requests, delayed };
}

async function browse(page: Page) {
  await page.getByRole("button", { name: "View calendar" }).click();
}

test.skip(process.env.NEXT_PUBLIC_STAGED_AVAILABILITY === "false", "These tests exercise staged loading.");

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-31T12:00:00Z"));
});

test("month two stays interactive while a single request loads later months", async ({ page }) => {
  const { requests, delayed } = await delayRemainder(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(requests).toEqual([]);
  await page.getByRole("link", { name: "Check availability" }).click();
  await expect(page).toHaveURL(/#availability$/);
  await browse(page);
  await expect(page.getByRole("heading", { name: "December 2026" })).toBeVisible();
  await expect(page.getByRole("button", { name: /December 31, 2026, Availability unknown/ })).toBeVisible();
  expect(requests).toEqual([initialQuery]);
  await page.getByRole("button", { name: "Next month" }).press("Enter");
  await page.getByRole("button", { name: /January 1, 2027, Some rooms available/ }).click();

  const rooms = page.getByRole("dialog").getByRole("listitem");
  await expect(rooms.filter({ hasText: "Room 2" }).getByText("Booked")).toBeVisible();
  await expect(rooms.filter({ hasText: "Room 3" }).getByText("Availability unknown")).toBeVisible();
  await expect.poll(() => requests).toEqual([initialQuery, restQuery]);
  delayed.resolve();
  await page.getByRole("button", { name: "Book now for Room 1" }).press("Enter");
  const dialog = page.getByRole("dialog", { name: "Booking inquiry" });
  await expect(dialog).toBeVisible();
  const message = await dialog.getByText(/Room 1.*2027-01-01/).innerText();
  const destinations = {
    Messenger: MESSENGER_URL,
    Viber: `viber://chat?number=%2B${VIBER_NUMBER.replace(/\D/g, "")}`,
    WhatsApp: `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}`,
  };
  for (const [name, href] of Object.entries(destinations)) {
    const link = dialog.getByRole("link", { name });
    await expect(link).toBeVisible();
    const url = new URL((await link.getAttribute("href"))!);
    expect(url.searchParams.get("text")).toBe(message);
    url.searchParams.delete("text");
    expect(url.href).toBe(href);
  }
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /January 1, 2027, Some rooms available/ })).toBeFocused();
});

test("guests can message management when availability fails to load", async ({ page }) => {
  const requests: string[] = [];
  await page.route("**/api/availability*", (route) => {
    requests.push(new URL(route.request().url()).search);
    if (requests.length === 1) return route.fulfill({ status: 502, json: { error: "Availability unavailable." } });
    return route.fulfill({ json: initial });
  });

  await page.goto("/");
  await page.getByRole("link", { name: "Check availability" }).click();
  await expect(page.getByRole("link", { name: "Chat on Messenger" })).toHaveAttribute("href", MESSENGER_URL);
  await browse(page);
  await expect(page.getByText("Availability couldn’t load.")).toBeVisible();

  const messenger = page.getByRole("dialog").getByRole("link", { name: "Chat on Messenger" });
  await expect(messenger).toBeVisible();
  await expect(messenger).toHaveAttribute("href", MESSENGER_URL);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator('[aria-current="date"]')).toBeVisible();
  expect(requests).toEqual([initialQuery, initialQuery]);
});

test("a delayed direct jump keeps the grid and navigation until coverage arrives", async ({ page }) => {
  const { requests, delayed } = await delayRemainder(page);
  await page.goto("/#availability");
  await browse(page);
  const choose = page.getByLabel("Choose month");
  const table = page.locator("#availability-table");
  await expect(page.locator('[aria-current="date"]')).toBeVisible();
  const height = await table.evaluate((element) => element.clientHeight);
  await choose.selectOption({ label: "May 2027" });
  await expect(page.getByRole("heading", { name: "May 2027" })).toBeVisible();
  await expect(page.getByText("Loading availability…")).toBeAttached();
  await expect(table.locator("tbody tr")).toHaveCount(6);
  await expect(table.locator("tbody span.rounded-md")).toHaveCount(42);
  await expect(table.locator("button")).toHaveCount(0);
  expect(await table.evaluate((element) => element.clientHeight)).toBe(height);
  await page.getByRole("button", { name: "Next month" }).click();
  await choose.selectOption({ label: "December 2026" });
  await expect(page.locator('[aria-current="date"]')).toBeVisible();
  await choose.selectOption({ label: "February 2027" });
  delayed.resolve();
  await expect(page.getByRole("button", { name: /February 1, 2027, Some rooms available/ })).toBeVisible();
  await expect(table.locator("tbody span.rounded-md")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /February 2, 2027, Availability unknown/ })).toBeVisible();
  await choose.selectOption({ label: "December 2027" });
  await expect(table.locator("button")).toHaveCount(30);
  expect(requests).toEqual([initialQuery, restQuery]);
});

test("a later failure leaves loaded months usable and retries only the missing range", async ({ page }) => {
  const requests: string[] = [];
  const retry = Promise.withResolvers<void>();
  await page.route("**/api/availability*", async (route) => {
    const query = new URL(route.request().url()).search;
    requests.push(query);
    if (requests.length === 2) return route.fulfill({ status: 502, json: {} });
    if (query === restQuery) await retry.promise;
    await route.fulfill({ json: query === restQuery ? rest : initial });
  });
  await page.goto("/#availability");
  await browse(page);
  const choose = page.getByLabel("Choose month");
  await choose.selectOption({ label: "February 2027" });
  await expect(page.getByText("Availability couldn’t load.")).toBeVisible();
  await page.getByRole("button", { name: "Previous month" }).click();
  await expect(page.getByText("Availability couldn’t load.")).toBeHidden();
  await expect(page.getByRole("button", { name: /January 1, 2027, Some rooms available/ })).toBeVisible();
  await page.getByRole("button", { name: "Next month" }).click();
  await page.getByRole("button", { name: "Try again" }).press("Enter");
  await expect(page.locator("#availability-table tbody span.rounded-md")).toHaveCount(42);
  retry.resolve();
  await expect(page.locator("#day-2027-02-01")).toBeVisible();
  expect(requests).toEqual([initialQuery, restQuery, restQuery]);
});

test("crossing Manila midnight discards the pending response and keeps the selected month", async ({ page }) => {
  const requests: string[] = [];
  const stale = Promise.withResolvers<void>();
  const nextWindow = {
    start: "2027-01-01", end: "2027-12-31", months: initial.window.months.slice(1),
  };
  await page.route("**/api/availability*", async (route) => {
    const query = new URL(route.request().url()).search;
    requests.push(query);
    if (requests.length === 1) return route.fulfill({ json: initial });
    if (requests.length === 2) {
      await stale.promise;
      return route.fulfill({ json: rest });
    }
    if (query === initialQuery) {
      return route.fulfill({ json: {
        window: nextWindow, range: { start: nextWindow.start, end: "2027-02-28" }, availability: {},
      } });
    }
    return route.fulfill({ json: {
      window: nextWindow, range: { start: "2027-03-01", end: nextWindow.end },
      availability: { "2027-03-01": { 1: "Booked" } },
    } });
  });
  await page.goto("/#availability");
  await browse(page);
  const choose = page.getByLabel("Choose month");
  await choose.selectOption({ label: "January 2027" });
  await expect.poll(() => requests).toEqual([initialQuery, restQuery]);
  await page.clock.setFixedTime(new Date("2026-12-31T16:00:00Z"));
  await choose.selectOption({ label: "March 2027" });
  await expect(page.getByRole("heading", { name: "March 2027" })).toBeVisible();
  await expect(page.locator("#day-2027-03-01")).toBeVisible();
  stale.resolve();
  await choose.selectOption({ label: "January 2027" });
  await expect(page.locator("#day-2027-01-01")).toHaveAttribute("aria-current", "date");
  await expect(page.locator("#day-2027-01-01")).toHaveAccessibleName(/Availability unknown/);
  expect(requests).toEqual([initialQuery, restQuery, initialQuery, "?start=2027-03-01&end=2027-12-31"]);
});

test("a first-month search loads extra nights once while navigating ahead and back", async ({ page }) => {
  const { requests, delayed } = await delayRemainder(page);
  await page.goto("/#availability");
  await page.getByLabel("Nights", { exact: true }).fill("33");
  await page.getByRole("button", { name: "Check availability" }).click();
  await expect.poll(() => requests).toEqual([initialQuery, restQuery]);
  await expect(page.locator("#day-2026-12-31")).toHaveAccessibleName(/Loading/);
  await page.getByRole("button", { name: "Next month" }).click();
  await page.getByRole("button", { name: "Previous month" }).click();
  delayed.resolve();
  await expect(page.locator("#day-2026-12-31")).toHaveAccessibleName(/Availability unknown/);
  expect(requests).toEqual([initialQuery, restQuery]);
});

test("a failed stay extension retries without hiding covered check-ins", async ({ page }) => {
  const requests: string[] = [];
  await page.route("**/api/availability*", async (route) => {
    const query = new URL(route.request().url()).search;
    requests.push(query);
    if (requests.length === 2) return route.fulfill({ status: 502, json: {} });
    await route.fulfill({ json: query === restQuery ? rest : initial });
  });
  await page.goto("/#availability");
  await page.getByLabel("Nights", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Check availability" }).click();
  await page.getByRole("button", { name: "Next month" }).click();
  await expect(page.getByText("Availability couldn’t load.")).toBeVisible();
  await expect(page.locator("#day-2027-01-31")).toBeDisabled();
  await page.locator("#day-2027-01-01").click();
  await expect(page.getByRole("heading", { name: "Availability unknown" })).toBeVisible();
  await page.getByRole("button", { name: "Back to calendar" }).click();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator("#day-2027-01-31")).toHaveAccessibleName(/Availability unknown/);
  await expect(page.locator("#day-2027-01-31")).toBeEnabled();
  expect(requests).toEqual([initialQuery, restQuery, restQuery]);
});
