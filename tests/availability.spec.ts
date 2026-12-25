import { expect, test } from "@playwright/test";
import { MESSENGER_URL } from "../constants";

test("guests can check a Room Night across months with one availability load", async ({ page }) => {
  let loads = 0;
  await page.route("/api/availability", (route) => {
    loads++;
    return route.fulfill({
      json: {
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
      },
    });
  });

  await page.goto("/");
  await page.getByRole("link", { name: "Check availability" }).click();
  await expect(page).toHaveURL(/#availability$/);
  await expect(page.getByRole("heading", { name: "December 2026" })).toBeVisible();
  await expect(page.getByRole("button", { name: /December 31, 2026, Availability unknown/ })).toBeVisible();
  await page.getByRole("button", { name: "Next month" }).click();
  await page.getByRole("button", { name: /January 1, 2027, Some rooms available/ }).click();

  const rooms = page.getByRole("dialog").getByRole("listitem");
  await expect(rooms.filter({ hasText: "Room 2" }).getByText("Booked")).toBeVisible();
  await expect(rooms.filter({ hasText: "Room 3" }).getByText("Availability unknown")).toBeVisible();
  expect(loads).toBe(1);
});

test("guests can message management when availability fails to load", async ({ page }) => {
  await page.route("/api/availability", (route) =>
    route.fulfill({ status: 502, json: { error: "Availability unavailable." } }),
  );

  await page.goto("/");
  await page.getByRole("link", { name: "Check availability" }).click();
  await expect(page.getByText("Availability couldn’t load.")).toBeVisible();

  const messenger = page.getByRole("link", { name: "Message us on Facebook" });
  await expect(messenger).toBeVisible();
  await expect(messenger).toHaveAttribute("href", MESSENGER_URL);
});
