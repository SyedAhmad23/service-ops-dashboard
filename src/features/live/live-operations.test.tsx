// @vitest-environment jsdom
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET as providersRoute } from "@/app/api/providers/route";
import { createQueryClient } from "@/lib/query-client";
import { getStore } from "@/server/store";
import { getRequest, resetServer, signInAs } from "@/test/api";
import { LiveOperations } from "./live-operations";
import { ProviderMap } from "./provider-map";

const fetchMock = vi.fn<(path: string) => Promise<Response>>();

function renderScreen() {
  render(
    <QueryClientProvider client={createQueryClient(vi.fn())}>
      <LiveOperations />
    </QueryClientProvider>,
  );
}

const listItem = (name: string) =>
  within(screen.getByRole("list", { name: "Providers" })).findByRole("button", {
    name: new RegExp(name),
  });
const marker = (name: string) => screen.findByTitle(new RegExp(name), {}, { timeout: 5_000 });

function seedNames(): [string, string] {
  const [first, second] = getStore().listProviders();
  if (!first || !second) throw new Error("The seed has no providers");
  return [first.name, second.name];
}

beforeEach(() => {
  resetServer();
  const sessionId = signInAs("viewer");
  fetchMock
    .mockReset()
    .mockImplementation(async (path) => providersRoute(getRequest(path, { sessionId })));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("selects the marker from the list, and the list item from the marker", async () => {
  const [first, second] = seedNames();
  renderScreen();
  await marker(first);

  await userEvent.click(await listItem(first));
  expect(await listItem(first)).toHaveAttribute("aria-current", "true");
  expect(await screen.findByRole("tooltip")).toHaveTextContent(first);

  fireEvent.click(await marker(second));
  expect(await listItem(second)).toHaveAttribute("aria-current", "true");
  expect(await listItem(first)).not.toHaveAttribute("aria-current");
  expect(await screen.findByRole("tooltip")).toHaveTextContent(second);
});

it("groups providers that cover each other, but never the selected one", async () => {
  const [first, second] = getStore().listProviders();
  if (!first || !second) throw new Error("The seed has no providers");
  getStore().updateProvider(second, { location: first.location });
  renderScreen();
  const both = new RegExp(`providers: .*${first.name}.*${second.name}`);
  await screen.findByTitle(both, {}, { timeout: 5_000 });

  await userEvent.click(await listItem(second.name));
  expect(screen.queryByTitle(both)).not.toBeInTheDocument();
  expect(await screen.findByRole("tooltip")).toHaveTextContent(second.name);
});

it("marks a provider stale after 30 seconds, even when nothing else happens", async () => {
  vi.useFakeTimers();
  const [name] = seedNames();
  renderScreen();
  await act(() => vi.advanceTimersByTimeAsync(0));
  const item = within(screen.getByRole("list")).getByRole("button", { name: new RegExp(name) });

  await act(() => vi.advanceTimersByTimeAsync(25_000));
  expect(item).not.toHaveTextContent("Stale");

  await act(() => vi.advanceTimersByTimeAsync(10_000));
  expect(item).toHaveTextContent("Stale");
  expect(item).toHaveTextContent("35 sec ago");
});

it("changes the marker text when a provider becomes stale", async () => {
  const [provider] = getStore().listProviders();
  if (!provider) throw new Error("The seed has no providers");
  const map = (lastLocationAt: string) => (
    <ProviderMap
      mapRef={null}
      providers={[{ ...provider, lastLocationAt }]}
      selectedId={null}
      onSelect={vi.fn()}
      coveredRight={0}
    />
  );
  const { rerender } = render(map(new Date().toISOString()));
  expect(await screen.findByTitle(`${provider.name}, On job`)).toBeInTheDocument();
  rerender(map("2026-01-15T12:00:00.000Z"));
  expect(await screen.findByTitle(`${provider.name}, Stale`)).toBeInTheDocument();
});

it("shows an error, then recovers after retry", async () => {
  const [name] = seedNames();
  const working = fetchMock.getMockImplementation();
  fetchMock.mockImplementation(async () => new Response("broken", { status: 500 }));
  renderScreen();
  expect(await screen.findByRole("alert", {}, { timeout: 3_000 })).toHaveTextContent(
    "Couldn't load providers. Try again.",
  );

  if (working) fetchMock.mockImplementation(working);
  await userEvent.click(screen.getByRole("button", { name: "Retry" }));
  await screen.findByRole("list", { name: "Providers" });
  expect(await listItem(name)).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("says when there are no providers", async () => {
  fetchMock.mockImplementation(async () => Response.json({ items: [] }));
  renderScreen();
  expect(await screen.findByText("There are no providers yet.")).toBeInTheDocument();
});
