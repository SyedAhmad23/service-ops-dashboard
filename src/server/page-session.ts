import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { signInPath } from "@/features/auth/return-path";
import { SESSION_COOKIE } from "./auth-guards";
import { CURRENT_PATH_HEADER } from "./current-path";
import { findSession, type Session } from "./sessions";

export async function getPageSession(): Promise<Session | undefined> {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  return id ? findSession(id) : undefined;
}

/** Call this in every protected page: a layout does not re-run when the user moves between pages. */
export async function requirePageSession(): Promise<Session> {
  const session = await getPageSession();
  if (!session) redirect(signInPath((await headers()).get(CURRENT_PATH_HEADER) ?? "/"));
  return session;
}
