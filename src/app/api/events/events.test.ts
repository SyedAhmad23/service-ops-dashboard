import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { deleteSession } from "@/server/sessions";
import { getStore } from "@/server/store";
import { liveEventSchema } from "@/shared/live-event";
import { getRequest, resetServer, signInAs } from "@/test/api";
import { GET } from "./route";

beforeEach(() => {
  resetServer();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

async function openStream(sessionId = signInAs("viewer")) {
  const response = await GET(getRequest("/api/events", { sessionId }));
  if (!response.body) throw new Error("The stream has no body");
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  return { response, reader, sessionId };
}

function changeOneRequest() {
  const request = getStore().getRequest("REQ-1048");
  if (!request) throw new Error("Missing seed request");
  return getStore().updateRequest(request, { status: "cancelled" });
}

it("rejects a client without a session", async () => {
  const response = await GET(getRequest("/api/events"));
  expect(response.status).toBe(401);
  expect(getStore().listenerCount).toBe(0);
});

it("sends each store change as an event", async () => {
  const { response, reader } = await openStream();
  expect(response.headers.get("content-type")).toBe("text/event-stream");
  expect((await reader.read()).value).toBe(": connected\n\n");

  const updated = changeOneRequest();

  const { value = "" } = await reader.read();
  expect(liveEventSchema.parse(JSON.parse(value.replace("data: ", "")))).toMatchObject({
    type: "request.updated",
    entityId: "REQ-1048",
    version: updated.version,
    changes: { status: "cancelled" },
  });
});

it("sends a heartbeat while nothing changes", async () => {
  const { reader } = await openStream();
  await reader.read();
  vi.advanceTimersByTime(15_000);
  expect((await reader.read()).value).toBe(": heartbeat\n\n");
});

it("closes and cleans up when the user signs out", async () => {
  const { reader, sessionId } = await openStream();
  await reader.read();
  deleteSession(sessionId);
  expect((await reader.read()).done).toBe(true);
  expect(getStore().listenerCount).toBe(0);
});

it("closes when the session expires, without waiting for another request", async () => {
  vi.stubEnv("SESSION_TTL_MINUTES", "1");
  const { reader } = await openStream();
  await reader.read();

  const drained = (async () => {
    while (!(await reader.read()).done);
  })();
  vi.advanceTimersByTime(60_000);
  await drained;
  expect(getStore().listenerCount).toBe(0);
});

it("cleans up when the client leaves", async () => {
  const response = await GET(getRequest("/api/events", { sessionId: signInAs("viewer") }));
  expect(getStore().listenerCount).toBe(1);
  await response.body?.cancel();
  expect(getStore().listenerCount).toBe(0);
  expect(() => changeOneRequest()).not.toThrow();
  expect(vi.getTimerCount()).toBe(0);
});
