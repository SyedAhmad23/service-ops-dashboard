import type { LiveEvent } from "@/shared/live-event";
import { onSessionEnd, type Session } from "./sessions";
import { getStore } from "./store";

const HEARTBEAT_MS = 15_000;

type LiveFeedOutput = {
  sendEvent: (event: LiveEvent) => void;
  sendHeartbeat: () => void;
  /** Called when the session ends, by sign-out or by expiry. */
  close: () => void;
};

/** Sends every store change to one client, over whichever connection it has. Returns a stop function. */
export function startLiveFeed(session: Session, output: LiveFeedOutput): () => void {
  const unsubscribe = getStore().subscribe(output.sendEvent);
  const heartbeat = setInterval(output.sendHeartbeat, HEARTBEAT_MS);
  const stopWatchingSession = onSessionEnd(session, () => {
    stop();
    output.close();
  });

  function stop() {
    unsubscribe();
    clearInterval(heartbeat);
    stopWatchingSession();
  }
  return stop;
}
