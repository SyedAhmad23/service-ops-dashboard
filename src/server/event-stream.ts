import { startLiveFeed } from "./live-feed";
import type { Session } from "./sessions";

/** A Server-Sent Events body that ends when the session ends or the client leaves. */
export function createEventStream(session: Session, clientGone: AbortSignal) {
  const encoder = new TextEncoder();
  let stopFeed = () => {};

  return new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(`${text}\n\n`));

      stopFeed = startLiveFeed(session, {
        sendEvent: (event) => send(`data: ${JSON.stringify(event)}`),
        // Lines starting with ":" are comments. They keep proxies from closing a quiet connection.
        sendHeartbeat: () => send(": heartbeat"),
        close: () => {
          clientGone.removeEventListener("abort", handleClientGone);
          controller.close();
        },
      });

      function handleClientGone() {
        stopFeed();
        controller.close();
      }
      clientGone.addEventListener("abort", handleClientGone, { once: true });

      // Sends the headers now, so the browser reports the connection as open.
      send(": connected");
    },
    cancel() {
      stopFeed();
    },
  });
}
