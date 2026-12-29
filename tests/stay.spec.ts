import { expect, test, type Page } from "@playwright/test";
import { getAvailabilityWindow } from "../lib/availability";

const now = new Date("2026-12-31T12:00:00Z");
const { start, end, months } = getAvailabilityWindow(now);
const windowDates = { start, end, months };
const staged = process.env.NEXT_PUBLIC_STAGED_AVAILABILITY !== "false";
const open = { 1: "Available", 2: "Available", 3: "Available", 4: "Available", 5: "Available" };
const closed = { 1: "Booked", 2: "Unavailable", 3: "Booked", 4: "Booked", 5: "Booked" };
const availability = {
  "2026-12-31": { ...closed, 2: "Available", 4: "Available" },
  "2027-01-01": { ...open, 1: "Booked" },
  "2027-01-02": closed,
  "2027-01-03": { ...closed, 1: "Available" },
  "2027-01-04": { ...closed, 3: "Available" },
  "2027-01-31": open,
  "2027-02-01": open,
};

async function visit(page: Page) {
  const requests: string[] = [];
  await page.clock.setFixedTime(now);
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    requests.push(url.pathname + url.search);
    const first = url.searchParams.has("range");
    const start = first ? windowDates.start : url.searchParams.get("start") ?? windowDates.start;
    const end = first ? "2027-01-31" : windowDates.end;
    const loaded = Object.entries(availability).filter(([key]) => key >= start && key <= end);
    await route.fulfill({ json: {
      window: windowDates,
      range: url.search ? { start, end } : undefined,
      availability: Object.fromEntries(loaded),
    } });
  });
  await page.goto("/#availability");
  return requests;
}

test("search matches the entire stay and shares one message and room estimate", async ({ page }) => {
  const requests = await visit(page);
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (message: string) => { document.body.dataset.copied = message; } },
    });
  });
  const input = page.getByLabel("Nights", { exact: true });
  await expect(input).toHaveValue("1");
  await page.getByRole("button", { name: "Increase nights" }).click();
  const submit = page.getByRole("button", { name: "Check availability" });
  await submit.press("Enter");
  const start = page.getByRole("button", { name: /December 31, 2026, Some rooms available/ });
  await expect(start).toHaveClass(/bg-gray-100/);
  const legend = page.getByLabel("Availability legend");
  await expect(legend).toContainText("All rooms available");
  await expect(legend).toContainText("Some rooms available");
  await start.press("Enter");
  await expect(page.getByRole("button", { name: /^Room / })).toHaveCount(2);
  const details = page.getByRole("dialog", { name: "Stay details" });
  await expect(details.getByText("₱—")).toBeVisible();
  await expect(details.getByText(/I want to book Room – from December 31/)).toBeVisible();
  await expect(details.getByRole("button", { name: "Copy message" })).toBeDisabled();
  const channels = ["Messenger", "Viber", "WhatsApp"].map((name) => page.getByRole("link", { name, exact: true }));
  for (const link of channels) {
    await expect(link).toBeDisabled();
    await expect(link).not.toHaveAttribute("href");
  }
  const room = page.getByRole("button", { name: "Room 2" });
  await expect(room).toHaveText("2");
  const initialBounds = await room.boundingBox();
  await room.click();
  expect(await room.boundingBox()).toEqual(initialBounds);
  await expect(page.getByRole("dialog").getByText(/₱2,200/)).toBeVisible();
  const draft = "I want to book Room 2 from December 31, 2026 to January 2, 2027.";
  for (const link of channels) {
    expect(new URL((await link.getAttribute("href"))!).searchParams.get("text")).toBe(draft);
  }
  await page.getByRole("button", { name: "Copy message" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-copied", draft);
  await page.getByRole("button", { name: "Room 4" }).click();
  await expect(page.getByRole("dialog").getByText(/₱2,600/)).toBeVisible();
  await page.getByRole("button", { name: "Back to calendar" }).click();
  await expect(start).toBeFocused();
  await page.getByRole("button", { name: "Next month" }).click();
  await expect(page.locator("#day-2027-01-01")).toHaveAccessibleName(/No match, selected night/);
  await page.locator("#day-2027-01-02").click();
  await expect(page.getByRole("heading", { name: "No match" })).toBeVisible();
  for (const link of channels) {
    const query = new URL((await link.getAttribute("href"))!).searchParams.get("text");
    expect(query).toBe("Is a room available from January 2 to January 4, 2027?");
  }
  await expect(page.getByRole("dialog").getByText(/₱/)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator("#day-2027-01-02")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(submit).toBeFocused();
  await expect(input).toHaveValue("2");
  await submit.click();
  await expect(page.getByRole("heading", { name: "January 2027" })).toBeVisible();
  await expect(page.locator("#day-2027-01-31")).toHaveAccessibleName(/All rooms available/);
  await expect(page.locator("#day-2027-01-31")).toHaveClass(/bg-white/);
  expect(requests).toEqual(staged ? [
    "/api/availability?range=initial", "/api/availability?start=2027-02-01&end=2027-12-30",
  ] : ["/api/availability"]);
});

test("yellow check-ins explain when guests need to switch rooms", async ({ page }) => {
  await visit(page);
  await page.getByLabel("Nights", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Check availability" }).click();
  await page.getByRole("button", { name: "Next month" }).click();
  const date = page.locator("#day-2027-01-03");
  await expect(date).toHaveAccessibleName(/Room switch required/);
  await expect(date).toHaveClass(/bg-yellow-100/);
  await expect(page.getByLabel("Availability legend")).toContainText("Room switch required");
  await date.click();
  const details = page.getByRole("dialog", { name: "Room switch required" });
  await expect(details).toContainText("switch rooms during your stay");
  await expect(details.getByRole("button", { name: /^Room / })).toHaveCount(0);
});

test("browse bypasses validation and restores the opener", async ({ page }) => {
  await visit(page);
  const field = page.getByLabel("Nights", { exact: true });
  for (const value of ["", "0", "-1", "1.5", "366", "2e1"]) {
    await field.fill(value);
    await field.press("Enter");
    await expect(page.locator("#nights-error")).toContainText("365");
    await expect(field).toBeFocused();
  }
  const browse = page.getByRole("button", { name: "View all availability" });
  await browse.click();
  await expect(page.locator("#day-2026-12-31")).toHaveClass(/bg-gray-100/);
  await page.locator("#day-2026-12-31").click();
  await page.getByRole("button", { name: "Book now for Room 2" }).click();
  await expect(page.getByRole("link", { name: "Messenger", exact: true })).toHaveAttribute("href", /Room.*2.*2026-12-31/);
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page.locator("#day-2026-12-31")).toBeFocused();
  await page.getByRole("button", { name: "Close calendar" }).click();
  await expect(browse).toBeFocused();
  await expect(field).toHaveValue("2e1");
});

test.describe("phone calendar", () => {
  test.use({
    viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true,
    contextOptions: { reducedMotion: "reduce" },
  });

  test("the calendar slides from and back to the bottom edge", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await visit(page);
    await page.evaluate(() => {
      document.addEventListener("animationstart", (event) => {
        if (event.target instanceof Element && event.target.matches('[role="dialog"]')) {
          document.body.dataset.calendarMotion = event.animationName;
        }
      });
    });
    const browse = page.getByRole("button", { name: "View all availability" });
    await browse.tap();
    const sheet = page.getByRole("dialog");
    await expect(page.locator("body")).toHaveAttribute("data-calendar-motion", "calendar-rise");
    await expect(sheet).toHaveCSS("transform", "none");
    const bounds = await sheet.boundingBox();
    expect(bounds!.y).toBeGreaterThanOrEqual(48);
    expect(bounds!.y + bounds!.height).toBeCloseTo(667);
    await page.touchscreen.tap(180, 20);
    await expect(page.locator("body")).toHaveAttribute("data-calendar-motion", "calendar-sink");
    await expect(sheet).toHaveCount(0);
    await expect(browse).toBeFocused();
  });

  test("stay details open centered over the calendar sheet", async ({ page }) => {
    await visit(page);
    await page.getByRole("button", { name: "Check availability" }).tap();
    await page.getByRole("button", { name: "Next month" }).tap();
    const date = page.locator("#day-2027-01-31");
    await date.tap();
    const details = page.getByRole("dialog", { name: "Stay details" });
    const bigRoom = details.getByRole("button", { name: "Room 5 (big room)" });
    await expect(bigRoom).toHaveText("5");
    await expect(bigRoom.locator("svg")).toBeVisible();
    const room = details.getByRole("button", { name: "Room 2" });
    const initialBounds = await room.boundingBox();
    await room.tap();
    expect(await room.boundingBox()).toEqual(initialBounds);
    const bounds = await details.boundingBox();
    expect(bounds!.x).toBeGreaterThan(0);
    expect(bounds!.y).toBeGreaterThan(0);
    expect(bounds!.x + bounds!.width / 2).toBeCloseTo(375 / 2);
    expect(bounds!.y + bounds!.height / 2).toBeCloseTo(667 / 2);
    await details.getByRole("button", { name: "Back to calendar" }).tap();
    await expect(date).toBeFocused();
  });

  test("tap, scroll and browser Back preserve the search", async ({ page }) => {
    await visit(page);
    const input = page.getByLabel("Nights", { exact: true });
    await expect(input).toHaveCSS("font-size", "16px");
    await input.fill("365");
    await expect(input).toHaveValue("365");
    const submit = page.getByRole("button", { name: "Check availability" });
    await submit.tap();
    await expect(input).not.toBeFocused();
    await expect(page.getByRole("heading", { name: "Check-in for 365 nights" })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCSS("width", "375px");
    await page.locator("#day-2026-12-31").tap();
    await expect(page.getByRole("heading", { name: "No match" })).toBeVisible();
    await page.goBack();
    await expect(page.locator("#day-2026-12-31")).toBeFocused();
    await expect(page.getByText("No confirmed matches for this month.")).toBeVisible();
    await page.getByRole("button", { name: "Next month" }).tap();
    await page.locator("#day-2027-01-01").tap();
    await expect(page.getByRole("heading", { name: "Can’t check full stay" })).toBeVisible();
    await page.getByRole("button", { name: "Back to calendar" }).tap();
    await expect(page.getByRole("button", { name: "Edit nights" })).toHaveCount(0);
    await page.getByRole("button", { name: "Close calendar" }).tap();
    await expect(submit).toBeFocused();
    await expect(input).toHaveValue("365");
  });
});
