import type { Page } from "@playwright/test";

/** Uses the public test accounts shown on the sign-in page. */
export async function signIn(page: Page, role: "admin" | "viewer"): Promise<void> {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(`${role}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill(`${role}-demo`);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("heading", { name: "Requests" }).waitFor();
}
