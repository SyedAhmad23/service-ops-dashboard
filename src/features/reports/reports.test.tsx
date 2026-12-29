// @vitest-environment jsdom
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET as reportsRoute } from "@/app/api/reports/route";
import { createQueryClient } from "@/lib/query-client";
import { getStore } from "@/server/store";
import { getRequest, resetServer, signInAs } from "@/test/api";
import { Reports } from "./reports";

const fetchMock = vi.fn<(path: string) => Promise<Response>>();
const callRoute = async (path: string) =>
  reportsRoute(getRequest(path, { sessionId: signInAs("viewer") }));

function renderReports() {
  render(
    <QueryClientProvider client={createQueryClient(vi.fn())}>
      <Reports />
    </QueryClientProvider>,
  );
}
const rows = async (name: string) =>
  within(await screen.findByRole("list", { name })).getAllByRole("listitem");

beforeEach(() => {
  resetServer();
  fetchMock.mockReset().mockImplementation(callRoute);
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

it("shows the numbers of both charts as text", async () => {
  renderReports();
  const waiting = await rows("Pending requests by waiting time");
  expect(waiting).toHaveLength(4);
  const counts = waiting.map((row) => Number(/(\d+) requests?$/.exec(row.textContent)?.[1]));
  expect(counts.reduce((sum, count) => sum + count, 0)).toBe(16);

  const providers = await rows("Jobs by provider");
  expect(providers).toHaveLength(6);
  expect(providers[0]).toHaveTextContent(/\d+ accepted, \d+ completed$/);
});

it("shows an error, then recovers after retry", async () => {
  fetchMock.mockImplementation(async () => new Response("broken", { status: 500 }));
  renderReports();
  expect(await screen.findByRole("alert", {}, { timeout: 3_000 })).toHaveTextContent(
    "Couldn't load reports. Try again.",
  );
  fetchMock.mockImplementation(callRoute);
  await userEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await rows("Jobs by provider")).toHaveLength(6);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("says so when nothing is pending", async () => {
  vi.spyOn(getStore(), "listRequests").mockReturnValue([]);
  renderReports();
  expect(await screen.findByText("No requests are pending.")).toBeInTheDocument();
});
