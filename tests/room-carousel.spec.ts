import { expect, test } from "@playwright/test";

test("Shift+wheel changes rooms while vertical scrolling moves the page", async ({ page }) => {
  await page.goto("/");
  const rooms = page.getByRole("region", { name: "Browse rooms" });
  await rooms.getByRole("button", { name: /View Room/ }).hover();
  const start = await page.evaluate(() => window.scrollY);

  await page.keyboard.down("Shift");
  await page.mouse.wheel(0, 100);
  await expect(rooms.getByRole("status")).toContainText("Room 2 of 5");
  await page.mouse.wheel(-100, 0);
  await expect(rooms.getByRole("status")).toContainText("Room 1 of 5");
  await page.keyboard.up("Shift");
  expect(await page.evaluate(() => window.scrollY)).toBe(start);

  await page.mouse.wheel(0, 100);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(start);
  await expect(rooms.getByRole("status")).toContainText("Room 1 of 5");
});

test("horizontal trackpad swipes browse rooms and gallery photos independently", async ({ page }) => {
  await page.goto("/");
  const rooms = page.getByRole("region", { name: "Browse rooms" });
  const cover = rooms.getByRole("button", { name: /View Room/ });
  await cover.hover();

  async function swipe(direction: 1 | -1) {
    for (let i = 0; i < 8; i++) {
      await page.mouse.wheel(direction * 85, 0);
    }
  }

  await swipe(1);
  await expect(rooms.getByRole("status")).toContainText("Room 2 of 5");
  await cover.click();
  const gallery = page.getByRole("dialog", { name: "Room 2" });
  await gallery.getByRole("img").hover();
  await swipe(-1);
  await expect(gallery.getByRole("status")).toHaveText("4 / 4");
  await page.keyboard.down("Shift");
  await page.mouse.wheel(0, 100);
  await page.keyboard.up("Shift");
  await expect(gallery.getByRole("status")).toHaveText("1 / 4");
  await page.keyboard.press("Escape");
  await expect(gallery).toBeHidden();
  await expect(rooms.getByRole("status")).toContainText("Room 2 of 5");
});
