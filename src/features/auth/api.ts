import { callApi } from "@/lib/api-client";
import type { LoginBody } from "@/shared/auth";

export async function signIn(credentials: LoginBody): Promise<void> {
  await callApi("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
}

export async function signOut(): Promise<void> {
  await callApi("/api/auth/logout", { method: "POST" });
}
