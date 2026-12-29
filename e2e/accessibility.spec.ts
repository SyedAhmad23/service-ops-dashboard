import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { signIn } from "./sign-in";

const SIZES = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 375, height: 812 },
  { width: 320, height: 640 },
];

async function expectAccessible(page: Page) {
  for (const size of SIZES) {
    await page.setViewportSize(size);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations, `axe at ${size.width}px`).toEqual([]);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `sideways scroll at ${size.width}px`).toBeLessThanOrEqual(0);

    // From 1024px on, the closed sidebar shows only icons and cuts the labels on purpose.
    if (size.width >= 1024) continue;
    const cutLinks = await page
      .getByRole("navigation")
      .getByRole("link")
      .evaluateAll((links) => links.filter((link) => link.scrollWidth > link.clientWidth).length);
    expect(cutLinks, `cut menu links at ${size.width}px`).toBe(0);
  }
}

test("sign-in, with field errors", async ({ page }) => {
  await page.goto("/sign-in");
  await expectAccessible(page);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Enter your password")).toBeVisible();
  await expectAccessible(page);
});

test("dashboard, with results and without", async ({ page }) => {
  await signIn(page, "admin");
  await expect(page.getByRole("link", { name: "REQ-1048" })).toBeVisible();
  await expectAccessible(page);
  await page.goto("/?search=zzzz");
  await expect(page.getByText("No requests match")).toBeVisible();
  await expectAccessible(page);
});

test("request details and the cancel dialog", async ({ page }) => {
  await signIn(page, "admin");
  await page.goto("/requests/REQ-1048");
  await expect(page.getByText("Karim Fernandes")).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Cancel request" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await expectAccessible(page);
});

test("live operations, even when the map tiles fail", async ({ page }) => {
  await page.route("https://tile.openstreetmap.org/**", (route) => route.abort());
  await signIn(page, "viewer");
  await page.goto("/live");
  await expect(page.getByText("The map background didn't load.")).toBeVisible();
  await expect(page.locator(".leaflet-marker-icon")).toHaveCount(6);
  await expectAccessible(page);
});

test("reports", async ({ page }) => {
  await signIn(page, "viewer");
  await page.getByRole("link", { name: "Reports" }).click();
  await expect(page.getByRole("table", { name: "Jobs by provider" })).toBeVisible();
  await expectAccessible(page);
});

test("page not found", async ({ page }) => {
  await page.goto("/nothing-here");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expectAccessible(page);
});

test("the keyboard can skip the top bar, and focus is not lost when a button disappears", async ({
  page,
}) => {
  await signIn(page, "admin");
  await page.goto("/?status=pending");
  await expect(page.getByRole("link", { name: "REQ-1048" })).toBeVisible();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /^Pending/ })).toBeFocused();

  await page.getByRole("button", { name: "Clear filters" }).press("Enter");
  await expect(page.getByRole("heading", { name: "Requests" })).toBeFocused();
});
