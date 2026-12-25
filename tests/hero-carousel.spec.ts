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

test("house photos keep moving after a full cycle and can still be paused", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByRole("region", { name: "House photos" });
  await expect(hero.locator(".slick-active img")).toBeInViewport();
  const track = hero.locator(".slick-track");
  const position = () => track.evaluate((element) => element.getBoundingClientRect().x);

  await track.evaluate((element) => {
    const [scroll] = element.getAnimations();
    scroll.currentTime = Number(scroll.effect!.getTiming().duration) + 1000;
  });
  const start = await position();
  await expect.poll(position).toBeLessThan(start - 2);

  await hero.getByRole("button", { name: "Pause house photos" }).click();
  await hero.getByRole("button", { name: "Resume house photos" }).click();
  const resumed = await position();
  await expect.poll(position).toBeLessThan(resumed - 2);
});
