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

/** Keeps one connection to /api/events open. Returns a function that closes it for good. */
export function openEventStream(options: EventStreamOptions): () => void {
  let source: EventSource | undefined;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let failedAttempts = 0;
  let isStopped = false;

  function disconnect() {
    clearTimeout(retryTimer);
    source?.close();
    source = undefined;
  }

  function connect() {
    disconnect();
    source = new EventSource("/api/events");
    source.onopen = () => {
      failedAttempts = 0;
      options.onStateChange("live");
      options.onOpen();
    };
    source.onmessage = ({ data }: MessageEvent<string>) => {
      const event = liveEventSchema.safeParse(JSON.parse(data));
      if (event.success) options.onEvent(event.data);
    };
    source.onerror = () => void handleFailure();
  }

  // EventSource hides the reason for a failure, a 401 included, so ask the API what is wrong.
  async function handleFailure() {
    disconnect();
    if (failedAttempts === 0) options.onStateChange("reconnecting");

    const problem = await options.checkSession().then(
      () => null,
      (error: unknown) => error,
    );
    if (isStopped || source) return;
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
