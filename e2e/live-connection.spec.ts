import { expect, test, type Browser, type Page } from "@playwright/test";
import { signIn } from "./sign-in";

/** Cancels a request as an admin in a separate browser session. */
async function cancelElsewhere(browser: Browser, id: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await signIn(page, "admin");
  const status = await page.evaluate(
    async (path) => (await fetch(path, { method: "POST" })).status,
    `/api/requests/${id}/cancel`,
  );
  expect(status).toBe(200);
  await context.close();
}

async function expectLiveChange(page: Page, browser: Browser, id: string) {
  await expect(page.getByRole("banner").getByRole("status")).toHaveText("Live");
  await page.goto(`/requests/${id}`);
  const main = page.getByRole("main");
  await expect(main.getByText("Pending").first()).toBeVisible();
  await expect(page.getByRole("banner").getByRole("status")).toHaveText("Live");
  await cancelElsewhere(browser, id);
  await expect(main.getByText("Cancelled").first()).toBeVisible();
}

test("live changes arrive over a WebSocket", async ({ page, browser }) => {
  const streams: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/api/events")) streams.push(request.url());
  });
  const opened = page.waitForEvent("websocket");
  await signIn(page, "viewer");
  expect((await opened).url()).toMatch(/^ws:.*\/api\/events\/socket$/);
  await expectLiveChange(page, browser, "REQ-1047");
  expect(streams).toEqual([]);
});

test("live changes still arrive when WebSockets are blocked", async ({ page, browser }) => {
  // The page's own security policy refuses this address, so the socket never opens.
  await page.addInitScript(() => {
    window.WebSocket = class extends WebSocket {
      constructor() {
        super("ws://blocked.invalid");
      }
    };
  });
  const stream = page.waitForRequest("**/api/events");
  await signIn(page, "viewer");
  await stream;
  await expectLiveChange(page, browser, "REQ-1046");
});
