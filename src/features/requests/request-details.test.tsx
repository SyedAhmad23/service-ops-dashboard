// @vitest-environment jsdom
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as cancelRoute } from "@/app/api/requests/[id]/cancel/route";
import { GET as detailsRoute } from "@/app/api/requests/[id]/route";
import { createQueryClient } from "@/lib/query-client";
import { getStore } from "@/server/store";
import type { Role } from "@/shared/auth";
import type { RequestStatus, ServiceRequest } from "@/shared/service-request";
import { getRequest, postRequest, resetServer, signInAs } from "@/test/api";
import { RequestDetails } from "./request-details";

let sessionId: string;

// Requests go to the real route handlers, so these tests cover the UI and the API together.
async function callRoute(path: string, init?: RequestInit): Promise<Response> {
  const context = { params: Promise.resolve({ id: path.split("/")[3] ?? "" }) };
  return init?.method === "POST"
    ? cancelRoute(postRequest(path, { sessionId }), context)
    : detailsRoute(getRequest(path, { sessionId }), context);
}

const fetchMock = vi.fn(callRoute);
const cancelCalls = () => fetchMock.mock.calls.filter(([path]) => path.endsWith("/cancel"));

function requestWithStatus(status: RequestStatus): ServiceRequest {
  const match = getStore()
    .listRequests()
    .find((request) => request.status === status);
  if (!match) throw new Error(`No ${status} request in the seed`);
  return match;
}

function renderDetails(id: string, role: Role = "admin") {
  sessionId = signInAs(role);
  const client = createQueryClient(vi.fn());
  render(
    <QueryClientProvider client={client}>
      <RequestDetails id={id} role={role} />
    </QueryClientProvider>,
  );
  return client;
}

async function openDialog() {
  await userEvent.click(await screen.findByRole("button", { name: "Cancel request" }));
  return screen.findByRole("alertdialog");
}

beforeEach(() => {
  resetServer();
  fetchMock.mockReset().mockImplementation(callRoute);
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("RequestDetails", () => {
  it("shows the provider, coordinates and status", async () => {
    const request = requestWithStatus("accepted");
    renderDetails(request.id);

    expect(await screen.findByText(request.providerName ?? "")).toBeInTheDocument();
    expect(screen.getByText("Accepted")).toBeInTheDocument();
    for (const { lat, lng } of [request.pickup, request.destination]) {
      expect(screen.getByText(`${lat.toFixed(5)}, ${lng.toFixed(5)}`)).toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: "Cancel request" })).not.toBeInTheDocument();
  });

  it.each(["REQ-9999", "nonsense"])("says when %s does not exist", async (id) => {
    renderDetails(id);
    expect(await screen.findByRole("heading", { name: "Request not found" })).toBeInTheDocument();
  });

  it("gives a viewer a read-only note and no cancel button", async () => {
    renderDetails(requestWithStatus("pending").id, "viewer");

    expect(await screen.findByText("Pending")).toBeInTheDocument();
    expect(screen.getByText(/Read-only access/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel request" })).not.toBeInTheDocument();
  });
});

describe("cancelling a request", () => {
  it("cancels after confirmation, sends it once and refreshes the list", async () => {
    const { id } = requestWithStatus("pending");
    const client = renderDetails(id);
    client.setQueryData(["requests", "list", {}], "cached list with old counts");
    await openDialog();

    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    fetchMock.mockImplementation(async (path, init) => {
      await gate;
      return callRoute(path, init);
    });
    await userEvent.dblClick(screen.getByRole("button", { name: "Cancel request" }));

    const sending = screen.getByRole("button", { name: "Cancelling…" });
    expect(sending).toHaveAttribute("aria-disabled", "true");
    expect(sending).toHaveFocus();
    await userEvent.click(sending);
    await userEvent.click(screen.getByRole("button", { name: "Keep request" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    release();

    expect(await screen.findByText("Request cancelled.")).toBeInTheDocument();
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel request" })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: id })).toHaveFocus());
    expect(cancelCalls()).toHaveLength(1);
    expect(getStore().getRequest(id)?.status).toBe("cancelled");
    expect(client.getQueryState(["requests", "list", {}])?.isInvalidated).toBe(true);
  });

  it("does nothing when the admin keeps the request, and returns focus to the button", async () => {
    const { id } = requestWithStatus("pending");
    renderDetails(id);
    await openDialog();

    await userEvent.click(screen.getByRole("button", { name: "Keep request" }));

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Cancel request" })).toHaveFocus(),
    );
    expect(cancelCalls()).toHaveLength(0);
  });

  it("shows an error in the dialog, then succeeds on retry", async () => {
    const { id } = requestWithStatus("pending");
    renderDetails(id);
    await openDialog();

    fetchMock.mockImplementationOnce(async () => new Response("broken", { status: 500 }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel request" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't cancel the request.");
    expect(screen.getByRole("button", { name: "Try again" })).toHaveFocus();
    expect(getStore().getRequest(id)?.status).toBe("pending");

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Request cancelled.")).toBeInTheDocument();
  });

  it("explains a 409 and loads the latest status", async () => {
    const request = requestWithStatus("pending");
    renderDetails(request.id);
    await openDialog();

    getStore().updateRequest(request, {
      status: "accepted",
      providerId: "PRV-01",
      providerName: "Bilal Noor",
    });
    await userEvent.click(screen.getByRole("button", { name: "Cancel request" }));

    expect(await screen.findByText(/changed before you could cancel it/)).toBeInTheDocument();
    expect(await screen.findByText("Accepted")).toBeInTheDocument();
    expect(screen.getByText("Bilal Noor")).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel request" })).not.toBeInTheDocument();
  });
});
