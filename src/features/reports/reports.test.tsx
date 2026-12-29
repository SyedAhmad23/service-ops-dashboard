// @vitest-environment jsdom
import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, within } from "@testing-library/react";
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
const providerRows = async () =>
  within(await screen.findByRole("table", { name: "Jobs by provider" })).getAllByRole("row").slice(1);

beforeEach(() => {
  resetServer();
  fetchMock.mockReset().mockImplementation(callRoute);
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

it("shows the key figures, the oldest pending requests and every provider", async () => {
  renderReports();
  expect(await providerRows()).toHaveLength(6);
  expect(screen.getByText("16 pending")).toBeInTheDocument();
  expect(screen.getByText("67%")).toBeInTheDocument();

  const [oldest] = getStore()
    .listRequests()
    .filter((request) => request.status === "pending");
  const waiting = within(screen.getByRole("list", { name: "Longest waiting requests" }));
  expect(waiting.getAllByRole("listitem")).toHaveLength(5);
  expect(waiting.getAllByRole("link")[0]).toHaveAttribute("href", `/requests/${oldest?.id}`);
  expect(screen.getByRole("link", { name: "View all 16 pending" })).toHaveAttribute(
    "href",
    "/?status=pending&sort=createdAt&order=asc",
  );
});

it("lets the keyboard read the chart, one period at a time", async () => {
  renderReports();
  const chart = await screen.findByRole("group", { name: /^Chart/ });
  const periods = within(chart).getAllByRole("listitem");
  const hoursOf = (index: number) => periods[index]?.textContent.split(": ")[0] ?? "missing";
  expect(periods).toHaveLength(12);

  act(() => chart.focus());
  expect(within(chart).getByText(hoursOf(11))).toBeInTheDocument();
  await userEvent.keyboard("{ArrowLeft}");
  expect(within(chart).getByText(hoursOf(10))).toBeInTheDocument();
  expect(within(chart).queryByText(hoursOf(11))).not.toBeInTheDocument();
});

it("shows an error, then recovers after retry", async () => {
  fetchMock.mockImplementation(async () => new Response("broken", { status: 500 }));
  renderReports();
  expect(await screen.findByRole("alert", {}, { timeout: 3_000 })).toHaveTextContent(
    "Couldn't load reports. Try again.",
  );
  fetchMock.mockImplementation(callRoute);
  await userEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await providerRows()).toHaveLength(6);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("says so when nothing is pending", async () => {
  vi.spyOn(getStore(), "listRequests").mockReturnValue([]);
  renderReports();
  expect(await screen.findByText("No requests are pending.")).toBeInTheDocument();
});
