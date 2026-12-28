import { expect, test, type Page } from "@playwright/test";
import { signIn } from "./sign-in";

const countButton = (page: Page, status: string, count: number) =>
  page.getByRole("button", { name: new RegExp(`^${status}\\s*${count}$`) });

test("an admin finds a pending request, cancels it, and sees the new status and counts", async ({
  page,
}) => {
  await signIn(page, "admin");
  await countButton(page, "Pending", 16).click();
  await page.getByLabel("Search by request ID, customer or provider").fill("REQ-1042");
  await expect(page).toHaveURL("/?search=REQ-1042&status=pending");
  await page.getByRole("link", { name: "REQ-1042" }).click();

  await expect(page).toHaveURL("/requests/REQ-1042");
  await expect(page.getByRole("status").filter({ hasText: "Pending" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel request" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Cancel request REQ-1042?" });
  await dialog.getByRole("button", { name: "Cancel request" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText("Request cancelled.")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /^Cancelled$/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel request" })).toHaveCount(0);

  await page.getByRole("link", { name: "Back to requests" }).click();
  await expect(countButton(page, "Pending", 15)).toBeVisible();
  await expect(countButton(page, "Cancelled", 9)).toBeVisible();
});

test("a viewer has no cancel button, and the API refuses a direct call", async ({ page }) => {
  await signIn(page, "viewer");
  await page.goto("/requests/REQ-1043");
  await expect(page.getByText("Read-only access. Only an admin can cancel requests.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel request" })).toHaveCount(0);

  // Sent from the page, so it carries the viewer's cookie and the correct Origin.
  const answer = await page.evaluate(async () => {
    const response = await fetch("/api/requests/REQ-1043/cancel", { method: "POST" });
    return { status: response.status, body: await response.json() };
  });
  expect(answer).toMatchObject({ status: 403, body: { error: { code: "FORBIDDEN" } } });

  await page.reload();
  await expect(page.getByRole("status").filter({ hasText: "Pending" })).toBeVisible();
});
