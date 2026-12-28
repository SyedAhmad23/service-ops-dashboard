import { onSessionEnd, type Session } from "./sessions";
import { getStore } from "./store";

const HEARTBEAT_MS = 15_000;

/** A Server-Sent Events body that ends when the session ends or the client leaves. */
export function createEventStream(session: Session, clientGone: AbortSignal) {
  const encoder = new TextEncoder();
  let cleanUp = () => {};

  return new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(`${text}\n\n`));
      const close = () => {
        cleanUp();
        controller.close();
      };

      const unsubscribe = getStore().subscribe((event) => send(`data: ${JSON.stringify(event)}`));
      const stopWatchingSession = onSessionEnd(session, close);
      // Lines starting with ":" are comments. They keep proxies from closing a quiet connection.
      const heartbeat = setInterval(() => send(": heartbeat"), HEARTBEAT_MS);
      clientGone.addEventListener("abort", close);

      cleanUp = () => {
        unsubscribe();
        stopWatchingSession();
        clearInterval(heartbeat);
        clientGone.removeEventListener("abort", close);
      };

      // Sends the headers now, so the browser reports the connection as open.
      send(": connected");
    },
    cancel() {
      cleanUp();
    },
  });
}
