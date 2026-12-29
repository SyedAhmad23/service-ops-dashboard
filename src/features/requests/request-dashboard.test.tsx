// @vitest-environment jsdom
import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as exportRoute } from "@/app/api/requests/export/route";
import { GET as listRoute } from "@/app/api/requests/route";
import { createQueryClient } from "@/lib/query-client";
import { deleteSession } from "@/server/sessions";
import { getStore } from "@/server/store";
import { getRequest, resetServer, signInAs } from "@/test/api";
import { RequestDashboard } from "./request-dashboard";

vi.mock("next/navigation", () => import("@/test/navigation"));

let sessionId: string;
const fetchMock = vi.fn<(path: string) => Promise<Response>>();
const onSessionExpired = vi.fn();

function renderDashboard(url = "/") {
  window.history.replaceState(null, "", url);
  const client = createQueryClient(onSessionExpired);
  render(
    <QueryClientProvider client={client}>
      <RequestDashboard />
    </QueryClientProvider>,
  );
  return client;
}

const tableRows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1);
const loadedLink = (id: string) =>
  within(screen.getByRole("table")).findByRole("link", { name: id });

beforeEach(() => {
  resetServer();
  sessionId = signInAs("viewer");
  onSessionExpired.mockReset();
  // Requests go to the real route handler, so these tests cover the UI and the API together.
  fetchMock.mockReset().mockImplementation((path) => listRoute(getRequest(path, { sessionId })));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("RequestDashboard", () => {
  it("shows an error, then recovers after retry", async () => {
    fetchMock.mockImplementation(async () => new Response("broken", { status: 500 }));
    renderDashboard();

    expect(await screen.findByRole("alert", {}, { timeout: 3000 })).toHaveTextContent(
      "Couldn't load requests. Try again.",
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    fetchMock.mockImplementation((path) => listRoute(getRequest(path, { sessionId })));
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    await screen.findByRole("table");
    expect(await loadedLink("REQ-1048")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Requests" })).toHaveFocus();
  });

  it("filters from a status count, goes back to page 1 and keeps the counts", async () => {
    renderDashboard("/?page=3");
    const accepted = await screen.findByRole("button", { name: /^Accepted\s*8$/ });

    await userEvent.click(accepted);

    await waitFor(() => expect(tableRows()).toHaveLength(8));
    expect(tableRows().every((row) => within(row).queryByText("Accepted"))).toBe(true);
    expect(window.location.search).toBe("?status=accepted");
    expect(accepted).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^Pending\s*16$/ })).toBeInTheDocument();
  });

  it("moves between pages and keeps the old rows visible while the next page loads", async () => {
    renderDashboard();
    await loadedLink("REQ-1048");

    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    fetchMock.mockImplementation(async (path) => {
      await gate;
      return listRoute(getRequest(path, { sessionId }));
    });
    await userEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(window.location.search).toBe("?page=2");
    expect(await loadedLink("REQ-1048")).toBeInTheDocument();

    release();
    expect(await loadedLink("REQ-1038")).toBeInTheDocument();
    expect(screen.getByText("Page 2 of 5")).toBeInTheDocument();
  });

  it("changes how many rows a page has, and goes back to page 1", async () => {
    renderDashboard("/?status=pending&page=2");
    await screen.findByText("Page 2 of 2");

    await userEvent.click(screen.getByRole("combobox", { name: "Rows per page" }));
    await userEvent.click(screen.getByRole("option", { name: "20" }));

    await waitFor(() => expect(tableRows()).toHaveLength(16));
    expect(window.location.search).toBe("?status=pending&pageSize=20");
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
  });

  it("shows a page size from a shared link, even one that is not in the list", async () => {
    renderDashboard("/?pageSize=15");
    await loadedLink("REQ-1034");
    expect(tableRows()).toHaveLength(15);
    expect(screen.getByRole("combobox", { name: "Rows per page" })).toHaveTextContent("15");
  });

  it("sorts from a column header and shows the direction", async () => {
    renderDashboard();
    await loadedLink("REQ-1048");

    await userEvent.click(screen.getByRole("button", { name: "Request ID" }));

    expect(await loadedLink("REQ-1001")).toBeInTheDocument();
    expect(window.location.search).toBe("?sort=id&order=asc");
    expect(screen.getByRole("columnheader", { name: "Request ID" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
  });

  it("sends one search request after typing stops", async () => {
    renderDashboard("/?page=2");
    await screen.findByText("Page 2 of 5");
    fetchMock.mockClear();

    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await user.type(screen.getByRole("searchbox"), "amina abbott");
    expect(fetchMock).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(300));

    await waitFor(() => expect(tableRows()).toHaveLength(1));
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(window.location.search).toBe("?search=amina+abbott");
  });

  it("tells no matches apart from no data", async () => {
    renderDashboard("/?search=nobody");
    expect(await screen.findByText("No requests match your search or filter.")).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("nobody");

    const main = screen.getByText("No requests match your search or filter.").parentElement;
    if (!main) throw new Error("Empty state has no container");
    await userEvent.click(within(main).getByRole("button", { name: "Clear filters" }));

    expect(await loadedLink("REQ-1048")).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("says so when there are no requests at all", async () => {
    vi.spyOn(getStore(), "listRequests").mockReturnValue([]);
    renderDashboard();
    expect(await screen.findByText("There are no requests yet.")).toBeInTheDocument();
  });

  it("exports every match of the current filter, and says when that fails", async () => {
    const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:csv");
    vi.spyOn(URL, "revokeObjectURL").mockReturnValue();
    const download = vi.spyOn(HTMLAnchorElement.prototype, "click").mockReturnValue();
    renderDashboard("/?status=accepted&page=1");
    await waitFor(() => expect(tableRows()).toHaveLength(8));

    fetchMock.mockImplementation(async () => new Response("broken", { status: 500 }));
    await userEvent.click(screen.getByRole("button", { name: "Export CSV" }));
    expect(await screen.findByText("Couldn't export requests. Try again.")).toBeInTheDocument();
    expect(download).not.toHaveBeenCalled();

    fetchMock.mockImplementation((path) => exportRoute(getRequest(path, { sessionId })));
    await userEvent.click(screen.getByRole("button", { name: "Export CSV" }));
    await waitFor(() => expect(download).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenLastCalledWith("/api/requests/export?status=accepted", undefined);
    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(screen.queryByText("Couldn't export requests. Try again.")).not.toBeInTheDocument();
  });

  it("clears the data and reports the expiry when the session ends", async () => {
    const client = renderDashboard();
    await loadedLink("REQ-1048");

    deleteSession(sessionId);
    await userEvent.click(screen.getByRole("button", { name: "Next" }));

    await waitFor(() => expect(onSessionExpired).toHaveBeenCalled());
    expect(
      client.getQueryCache().findAll({ predicate: (q) => q.state.data !== undefined }),
    ).toEqual([]);
  });
});
