import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { signIn } from "./sign-in";

test("a viewer downloads the filtered list as a CSV file", async ({ page }) => {
  await signIn(page, "viewer");
  await page.goto("/?status=accepted&sort=id&order=asc");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const download = await downloading;

  expect(download.suggestedFilename()).toBe("requests.csv");
  const lines = (await readFile(await download.path(), "utf8")).trimEnd().split("\r\n");
  expect(lines).toHaveLength(9);
  expect(lines[0]).toContain("Request ID,Customer,Provider,Status");
  expect(lines.slice(1).every((line) => line.includes(",accepted,"))).toBe(true);
});
