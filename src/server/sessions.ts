import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { User } from "@/shared/auth";

export type Session = { id: string; user: User; expiresAt: number };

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
  };
  getSessions().set(session.id, session);
  return session;
}

export function findSession(id: string): Session | undefined {
  const session = getSessions().get(id);
  if (session && session.expiresAt <= Date.now()) {
    getSessions().delete(id);
    return undefined;
  }
  return session;
}

export function deleteSession(id: string): void {
  getSessions().delete(id);
}

function removeExpiredSessions(): void {
  for (const id of getSessions().keys()) findSession(id);
}
