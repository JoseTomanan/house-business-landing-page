import { expect, test } from "@playwright/test";

test.use({
  browserName: "webkit",
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test("the active house photo appears on mobile WebKit", async ({ page }) => {
  await page.goto("/");

  const photo = page.getByRole("region", { name: "House photos" }).locator(".slick-active img");
  await expect(photo).toBeInViewport();
});
