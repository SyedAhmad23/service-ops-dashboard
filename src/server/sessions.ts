import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { User } from "@/shared/auth";

export type Session = {
  id: string;
  user: User;
  expiresAt: number;
  endListeners: Set<() => void>;
};

const ttlMinutesSchema = z.coerce.number().int().min(1).max(1440).default(30);

declare global {
  var serviceOpsSessions: Map<string, Session> | undefined;
}

// On globalThis so a hot reload does not sign everyone out.
function getSessions(): Map<string, Session> {
  return (globalThis.serviceOpsSessions ??= new Map());
}

export function createSession(user: User): Session {
  removeExpiredSessions();
  const ttlMinutes = ttlMinutesSchema.parse(process.env.SESSION_TTL_MINUTES);
  const session: Session = {
    id: randomBytes(32).toString("base64url"),
    user,
    expiresAt: Date.now() + ttlMinutes * 60_000,
    endListeners: new Set(),
  };
  getSessions().set(session.id, session);
  return session;
}

export function findSession(id: string): Session | undefined {
  const session = getSessions().get(id);
  if (session && session.expiresAt <= Date.now()) {
    deleteSession(id);
    return undefined;
  }
  return session;
}

export function deleteSession(id: string): void {
  const session = getSessions().get(id);
  getSessions().delete(id);
  session?.endListeners.forEach((notify) => notify());
}

/** Calls the listener when the session ends, by sign-out or by expiry. Returns an unsubscribe. */
export function onSessionEnd(session: Session, listener: () => void): () => void {
  session.endListeners.add(listener);
  const expiryTimer = setTimeout(() => deleteSession(session.id), session.expiresAt - Date.now());
  return () => {
    session.endListeners.delete(listener);
    clearTimeout(expiryTimer);
  };
}

function removeExpiredSessions(): void {
  for (const id of getSessions().keys()) findSession(id);
}
