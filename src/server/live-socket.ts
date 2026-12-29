import { STATUS_CODES, type IncomingMessage } from "node:http";
import type { Duplex } from "node:stream";
import { NextRequest } from "next/server";
import { WebSocketServer } from "ws";
import { respond } from "./api-error";
import { requireSameOrigin, requireSession } from "./auth-guards";
import { startLiveFeed } from "./live-feed";

// The browser never sends anything on this socket, so a large message can only be abuse.
const MAX_INCOMING_BYTES = 1_024;

const webSockets = new WebSocketServer({ noServer: true, maxPayload: MAX_INCOMING_BYTES });

/** Opens a WebSocket with the same events as /api/events, after the same checks as the API routes. */
export async function handleLiveSocket(
  request: IncomingMessage,
  socket: Duplex,
  head: Buffer,
): Promise<void> {
  const checked = await respond(() => {
    const apiRequest = toApiRequest(request);
    // A browser lets any site open a WebSocket to this one and sends the cookie along.
    requireSameOrigin(apiRequest);
    const session = requireSession(apiRequest);

    webSockets.handleUpgrade(request, socket, head, (client) => {
      const stopFeed = startLiveFeed(session, {
        sendEvent: (event) => client.send(JSON.stringify(event)),
        sendHeartbeat: () => client.ping(),
        close: () => client.close(),
      });
      client.on("close", stopFeed);
      client.on("error", () => client.terminate());
    });
    return new Response();
  });

  if (!checked.ok) {
    const { status } = checked;
    socket.end(`HTTP/1.1 ${status} ${STATUS_CODES[status]}\r\nConnection: close\r\n\r\n`);
  }
}

function toApiRequest({ url, headers }: IncomingMessage): NextRequest {
  const copied = new Headers();
  for (const name of ["host", "origin", "cookie"] as const) {
    const value = headers[name];
    if (value) copied.set(name, value);
  }
  return new NextRequest(new URL(url ?? "/", "http://localhost"), { headers: copied });
}

declare global {
  var serviceOpsLiveSocket: typeof handleLiveSocket | undefined;
}

/** server.mjs is not compiled with the app and cannot import this, so it reads it from globalThis. */
export function registerLiveSocket(): void {
  globalThis.serviceOpsLiveSocket = handleLiveSocket;
}
