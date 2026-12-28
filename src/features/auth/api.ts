import { callApi } from "@/lib/api-client";
import { sessionResponseSchema, type LoginBody, type SessionResponse } from "@/shared/auth";

export async function signIn(credentials: LoginBody): Promise<void> {
  await callApi("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
}

export async function fetchSession(): Promise<SessionResponse> {
  const response = await callApi("/api/auth/me");
  return sessionResponseSchema.parse(await response.json());
}

export async function signOut(): Promise<void> {
  await callApi("/api/auth/logout", { method: "POST" });
}
