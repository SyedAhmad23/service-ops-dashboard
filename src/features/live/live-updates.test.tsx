// @vitest-environment jsdom
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as sessionRoute } from "@/app/api/auth/me/route";
import { GET as providersRoute } from "@/app/api/providers/route";
import { GET as detailsRoute } from "@/app/api/requests/[id]/route";
import { GET as listRoute } from "@/app/api/requests/route";
import { useRequest, useRequestList } from "@/features/requests/queries";
import { createQueryClient } from "@/lib/query-client";
import { deleteSession } from "@/server/sessions";
import { getStore } from "@/server/store";
import type { LiveEvent } from "@/shared/live-event";
import type { RequestStatus } from "@/shared/service-request";
import { getRequest, resetServer, signInAs } from "@/test/api";
import type { ConnectionState } from "./event-stream";
import { startLiveUpdates } from "./live-updates";
import { useProviders } from "./queries";

/** Stands in for the browser's connections, wired straight to the server's store. */
class FakeConnection {
  static opened: FakeConnection[] = [];
  onopen?: () => void;
  onmessage?: (message: { data: string }) => void;
  isClosed = false;
  private readonly unsubscribe = getStore().subscribe((event) => this.send(event));

  constructor(readonly url: string | URL) {
    FakeConnection.opened.push(this);
  }
  send(event: LiveEvent) {
    if (!this.isClosed) this.onmessage?.({ data: JSON.stringify(event) });
  }
  close() {
    this.isClosed = true;
    this.unsubscribe();
  }
}
class FakeEventSource extends FakeConnection {
  onerror?: () => void;
  fail() {
    this.onerror?.();
  }
}
class FakeWebSocket extends FakeConnection {
  onclose?: () => void;
  fail() {
    this.onclose?.();
  }
  override close() {
    super.close();
    // A real WebSocket reports its own close too, a moment later.
    queueMicrotask(() => this.onclose?.());
  }
}

const ID = "REQ-1048";
const LIST = {
  search: "",
  status: "pending",
  sort: "createdAt",
  order: "desc",
  page: 1,
  pageSize: 10,
} as const;

let sessionId: string;
let client: QueryClient;
let stop: () => void;
const onSessionExpired = vi.fn();
const onStateChange = vi.fn<(state: ConnectionState) => void>();

async function callRoute(path: string): Promise<Response> {
  const request = getRequest(path, { sessionId });
  if (path === "/api/auth/me") return sessionRoute(request);
  if (path === "/api/providers") return providersRoute(request);
  if (path.startsWith("/api/requests?")) return listRoute(request);
  return detailsRoute(request, { params: Promise.resolve({ id: path.split("/")[3] ?? "" }) });
}
const fetchMock = vi.fn(callRoute);
const callsTo = (start: string) =>
  fetchMock.mock.calls.filter(([path]) => path.startsWith(start)).length;

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

function latest(): FakeWebSocket | FakeEventSource {
  const connection = FakeConnection.opened.at(-1);
  if (connection instanceof FakeWebSocket || connection instanceof FakeEventSource) {
    return connection;
  }
  throw new Error("No connection was opened");
}

function changeStatus(status: RequestStatus) {
  const request = getStore().getRequest(ID);
  if (!request) throw new Error(`${ID} is not in the seed`);
  act(() => void getStore().updateRequest(request, { status }));
}

function renderScreens() {
  const { result } = renderHook(
    () => ({ list: useRequestList(LIST), details: useRequest(ID), providers: useProviders() }),
    {
      wrapper: ({ children }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  );
  return result;
}

async function connect() {
  stop = startLiveUpdates(client, onStateChange);
  act(() => latest().onopen?.());
  await advance(0);
}

async function failStream() {
  act(() => latest().fail());
  await advance(0);
}

beforeEach(() => {
  vi.useFakeTimers();
  resetServer();
  sessionId = signInAs("viewer");
  FakeConnection.opened = [];
  onSessionExpired.mockReset();
  onStateChange.mockReset();
  fetchMock.mockReset().mockImplementation(callRoute);
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("EventSource", FakeEventSource);
  vi.stubGlobal("WebSocket", FakeWebSocket);
  client = createQueryClient(onSessionExpired);
});

afterEach(() => {
  stop();
  client.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("live events", () => {
  it("update the open request and its row at once, without waiting for the API", async () => {
    const screens = renderScreens();
    await connect();
    fetchMock.mockImplementation(() => new Promise(() => {}));

    changeStatus("accepted");
    await advance(0);

    expect(screens.current.details.data?.status).toBe("accepted");
    const row = screens.current.list.data?.items.find((item) => item.id === ID);
    expect(row?.status).toBe("accepted");
  });

  it("move a provider without refetching anything", async () => {
    const screens = renderScreens();
    await connect();
    fetchMock.mockClear();

    const provider = getStore().getProvider("PRV-01");
    if (!provider) throw new Error("PRV-01 is not in the seed");
    act(() => void getStore().updateProvider(provider, { location: { lat: 25.2, lng: 55.3 } }));
    await advance(5_000);

    expect(screens.current.providers.data?.items[0]?.location).toEqual({ lat: 25.2, lng: 55.3 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refetch the list and counts once for a burst of status changes", async () => {
    const screens = renderScreens();
    await connect();
    const listCalls = callsTo("/api/requests?");

    changeStatus("accepted");
    await advance(100);
    changeStatus("completed");
    await advance(1_000);

    expect(callsTo("/api/requests?")).toBe(listCalls + 1);
    expect(screens.current.list.data?.items.some((item) => item.id === ID)).toBe(false);
    expect(screens.current.list.data?.counts).toMatchObject({ pending: 15, completed: 17 });
  });

  it("are not undone by a slow API response that is older", async () => {
    const screens = renderScreens();
    await connect();

    const oldResponses = {
      list: await callRoute("/api/requests?status=pending"),
      details: await callRoute(`/api/requests/${ID}`),
    };
    let respond = () => {};
    const released = new Promise<void>((resolve) => (respond = resolve));
    fetchMock.mockImplementation(async (path) => {
      await released;
      if (path.startsWith("/api/requests?")) return oldResponses.list.clone();
      if (path.startsWith("/api/requests/")) return oldResponses.details.clone();
      return callRoute(path);
    });
    void client.invalidateQueries();
    changeStatus("accepted");

    respond();
    await advance(50);

    expect(screens.current.details.isFetching).toBe(false);
    expect(screens.current.details.data).toMatchObject({ status: "accepted", version: 2 });
    const row = screens.current.list.data?.items.find((item) => item.id === ID);
    expect(row).toMatchObject({ status: "accepted", version: 2 });
  });
});

describe("the connection", () => {
  it("catches up on changes it missed while it was down", async () => {
    const screens = renderScreens();
    await connect();
    await failStream();
    expect(onStateChange).toHaveBeenLastCalledWith("reconnecting");

    changeStatus("accepted");
    const provider = getStore().getProvider("PRV-01");
    if (!provider) throw new Error("PRV-01 is not in the seed");
    getStore().updateProvider(provider, { status: "available", location: { lat: 25, lng: 55 } });
    expect(screens.current.details.data?.status).toBe("pending");

    await advance(1_000);
    expect(FakeConnection.opened).toHaveLength(2);
    act(() => latest().onopen?.());
    await advance(0);

    expect(onStateChange).toHaveBeenLastCalledWith("live");
    expect(screens.current.details.data?.status).toBe("accepted");
    expect(screens.current.list.data?.counts.pending).toBe(15);
    expect(screens.current.providers.data?.items[0]?.location).toEqual({ lat: 25, lng: 55 });
  });

  it("uses a WebSocket, and keeps using it after a drop", async () => {
    await connect();
    expect(latest()).toBeInstanceOf(FakeWebSocket);
    expect(String(latest().url)).toBe("ws://localhost:3000/api/events/socket");
    await failStream();
    await advance(1_000);
    expect(FakeConnection.opened).toHaveLength(2);
    expect(latest()).toBeInstanceOf(FakeWebSocket);
  });

  it("changes to Server-Sent Events when a WebSocket can't open", async () => {
    const screens = renderScreens();
    stop = startLiveUpdates(client, onStateChange);
    await failStream();
    await advance(1_000);
    expect(latest()).toBeInstanceOf(FakeEventSource);
    expect(latest().url).toBe("/api/events");

    act(() => latest().onopen?.());
    await advance(0);
    changeStatus("accepted");
    await advance(0);
    expect(onStateChange).toHaveBeenLastCalledWith("live");
    expect(screens.current.details.data?.status).toBe("accepted");
  });

  it("waits longer after each failed attempt", async () => {
    await connect();
    await failStream();
    await advance(1_000);
    await failStream();
    await advance(1_000);
    expect(FakeConnection.opened).toHaveLength(2);
    await advance(1_000);
    expect(FakeConnection.opened).toHaveLength(3);
  });

  it("reports an expired session and stops trying", async () => {
    await connect();
    deleteSession(sessionId);
    await failStream();
    await advance(60_000);

    expect(onSessionExpired).toHaveBeenCalledOnce();
    expect(FakeConnection.opened).toHaveLength(1);
  });

  it("shows Offline when the server can't be reached, then recovers", async () => {
    await connect();
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    act(() => latest().fail());
    await advance(1_500);
    expect(onStateChange).toHaveBeenLastCalledWith("offline");

    await advance(1_000);
    act(() => latest().onopen?.());
    expect(onStateChange).toHaveBeenLastCalledWith("live");
  });

  it("reacts to the browser going offline and back online", async () => {
    await connect();
    act(() => void window.dispatchEvent(new Event("offline")));
    expect(onStateChange).toHaveBeenLastCalledWith("offline");
    expect(latest().isClosed).toBe(true);

    act(() => void window.dispatchEvent(new Event("online")));
    expect(FakeConnection.opened).toHaveLength(2);
  });

  it("closes for good when the screen goes away", async () => {
    await connect();
    stop();
    window.dispatchEvent(new Event("online"));
    await advance(60_000);
    expect(latest().isClosed).toBe(true);
    expect(FakeConnection.opened).toHaveLength(1);
  });
});
