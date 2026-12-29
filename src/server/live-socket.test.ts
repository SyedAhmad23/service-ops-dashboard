import { once } from "node:events";
import { createServer } from "node:http";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { WebSocket } from "ws";
import { liveEventSchema } from "@/shared/live-event";
import { resetServer, signInAs } from "@/test/api";
import { SESSION_COOKIE } from "./auth-guards";
import { handleLiveSocket } from "./live-socket";
import { deleteSession } from "./sessions";
import { getStore } from "./store";

const server = createServer().on("upgrade", handleLiveSocket);
let address: string;

beforeEach(async () => {
  resetServer();
  server.listen(0);
  await once(server, "listening");
  const bound = server.address();
  if (!bound || typeof bound === "string") throw new Error("The server has no port");
  address = `localhost:${bound.port}`;
});
afterEach(async () => {
  server.close();
  await once(server, "close");
});

function openSocket({ sessionId = "", origin = `http://${address}` } = {}) {
  return new WebSocket(`ws://${address}/api/events/socket`, {
    origin,
    headers: { cookie: `${SESSION_COOKIE}=${sessionId}` },
  });
}

async function refusedStatus(socket: WebSocket): Promise<number | undefined> {
  const [, response] = await once(socket, "unexpected-response");
  return response.statusCode;
}

const noListeners = () => vi.waitFor(() => expect(getStore().listenerCount).toBe(0));

it("sends each store change as an event, and cleans up when the client leaves", async () => {
  const socket = openSocket({ sessionId: signInAs("viewer") });
  await once(socket, "open");
  const request = getStore().getRequest("REQ-1048");
  if (!request) throw new Error("Missing seed request");

  const message = once(socket, "message");
  getStore().updateRequest(request, { status: "cancelled" });
  const [data] = await message;
  expect(liveEventSchema.parse(JSON.parse(String(data)))).toMatchObject({
    entityId: "REQ-1048",
    version: request.version + 1,
    changes: { status: "cancelled" },
  });

  socket.close();
  await noListeners();
});

it("closes when the user signs out", async () => {
  const sessionId = signInAs("viewer");
  const socket = openSocket({ sessionId });
  await once(socket, "open");
  const closed = once(socket, "close");
  deleteSession(sessionId);
  await closed;
  expect(getStore().listenerCount).toBe(0);
});

it("refuses a client without a session, and a page from another site", async () => {
  expect(await refusedStatus(openSocket())).toBe(401);
  const foreign = openSocket({ sessionId: signInAs("admin"), origin: "https://evil.example" });
  expect(await refusedStatus(foreign)).toBe(403);
  expect(getStore().listenerCount).toBe(0);
});

it("drops a client that sends a large message", async () => {
  const socket = openSocket({ sessionId: signInAs("viewer") });
  await once(socket, "open");
  const closed = once(socket, "close");
  socket.send("x".repeat(2_000));
  await closed;
  await noListeners();
});
