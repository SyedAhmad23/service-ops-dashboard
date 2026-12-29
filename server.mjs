// Next.js routes cannot open a WebSocket, so this runs Next.js behind our own HTTP server and
// takes over the one WebSocket address. Everything else goes to Next.js unchanged.
import { createServer } from "node:http";

const LIVE_SOCKET_PATH = "/api/events/socket";

const dev = process.argv.includes("--dev");
const port = Number(process.env.PORT ?? 3000);

// React picks its development or production build from this while it loads, so it has to come first.
process.env.NODE_ENV = dev ? "development" : "production";
const { default: next } = await import("next");

const server = createServer();
const app = next({ dev, port, httpServer: server });
await app.prepare();

server.on("request", app.getRequestHandler());
server.on("upgrade", (request, socket, head) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (pathname === LIVE_SOCKET_PATH) globalThis.serviceOpsLiveSocket(request, socket, head);
});
server.listen(port, () => {
  console.log(`Ready on http://localhost:${port}`);
});
