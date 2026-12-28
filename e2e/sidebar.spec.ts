import { expect, test } from "@playwright/test";
import { signIn } from "./sign-in";

test("the sidebar opens on hover, and stays open when pinned, even after a reload", async ({
  page,
}) => {
  await signIn(page, "viewer");
  const sidebar = page.getByRole("banner").locator("> div");
  const width = async () => (await sidebar.boundingBox())?.width;
  const contentLeft = async () => (await page.getByRole("main").boundingBox())?.x;
  const pin = page.getByRole("button", { name: "Keep the menu open" });

  await page.mouse.move(900, 400);
  await expect.poll(width).toBe(64);
  await page.mouse.move(30, 300);
  await expect.poll(width).toBe(240);
  expect(await contentLeft()).toBe(64);

  await pin.click();
  await page.mouse.move(900, 400);
  await expect.poll(contentLeft).toBe(240);
  await page.reload();
  await expect(pin).toHaveAttribute("aria-pressed", "true");
  expect(await contentLeft()).toBe(240);

  await pin.click();
  await page.mouse.move(900, 400);
  await expect.poll(width).toBe(64);
});
