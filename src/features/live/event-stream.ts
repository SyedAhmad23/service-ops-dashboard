import { ApiRequestError } from "@/lib/api-client";
import { liveEventSchema, type LiveEvent } from "@/shared/live-event";

export type ConnectionState = "connecting" | "live" | "reconnecting" | "offline";

type EventStreamOptions = {
  onOpen: () => void;
  onEvent: (event: LiveEvent) => void;
  onStateChange: (state: ConnectionState) => void;
  /** Rejects when the session has ended or the server can't be reached. */
  checkSession: () => Promise<unknown>;
};

const FIRST_RETRY_MS = 1_000;
const MAX_RETRY_MS = 15_000;

/**
 * Keeps one live connection open. Returns a function that closes it for good.
 *
 * It starts with a WebSocket. Some proxies block those, so when a connection fails without ever
 * opening, the next attempt uses the other kind: Server-Sent Events, which is plain HTTP.
 */
export function openEventStream(options: EventStreamOptions): () => void {
  let connection: WebSocket | EventSource | undefined;
  let usesWebSocket = true;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let failedAttempts = 0;
  let isStopped = false;

  function disconnect() {
    clearTimeout(retryTimer);
    connection?.close();
    connection = undefined;
  }

  function connect() {
    disconnect();
    let hasOpened = false;
    const handleEnd = () => {
      // Our own disconnect() also ends a WebSocket, and that is not a failure.
      if (connection !== opened) return;
      if (!hasOpened) usesWebSocket = !usesWebSocket;
      void handleFailure();
    };

    const opened = usesWebSocket ? new WebSocket(socketUrl()) : new EventSource("/api/events");
    // Whichever comes first counts. A WebSocket that drops may only send "close", and one that the
    // browser blocks only sends "error".
    opened.onerror = handleEnd;
    if (opened instanceof WebSocket) opened.onclose = handleEnd;
    connection = opened;

    opened.onopen = () => {
      hasOpened = true;
      failedAttempts = 0;
      options.onStateChange("live");
      options.onOpen();
    };
    opened.onmessage = ({ data }: MessageEvent<string>) => {
      const event = liveEventSchema.safeParse(JSON.parse(data));
      if (event.success) options.onEvent(event.data);
    };
  }

  // Neither kind says why it failed, not even for a 401, so ask the API what is wrong.
  async function handleFailure() {
    disconnect();
    if (failedAttempts === 0) options.onStateChange("reconnecting");

    const problem = await options.checkSession().then(
      () => null,
      (error: unknown) => error,
    );
    if (isStopped || connection) return;
    if (problem instanceof ApiRequestError && problem.code === "UNAUTHENTICATED") return;

    const isServerReachable = problem === null || problem instanceof ApiRequestError;
    options.onStateChange(isServerReachable ? "reconnecting" : "offline");
    retryTimer = setTimeout(connect, Math.min(FIRST_RETRY_MS * 2 ** failedAttempts, MAX_RETRY_MS));
    failedAttempts += 1;
  }

  function handleBrowserOffline() {
    disconnect();
    options.onStateChange("offline");
  }

  window.addEventListener("online", connect);
  window.addEventListener("offline", handleBrowserOffline);
  connect();

  return () => {
    isStopped = true;
    disconnect();
    window.removeEventListener("online", connect);
    window.removeEventListener("offline", handleBrowserOffline);
  };
}

function socketUrl(): URL {
  const url = new URL("/api/events/socket", window.location.href);
  url.protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return url;
}
