const ANY_ORIGIN = "http://internal";

/** Returns the path if it stays inside this app, otherwise the dashboard. */
export function safeReturnPath(path: string | undefined): string {
  if (!path?.startsWith("/") || !URL.canParse(path, ANY_ORIGIN)) return "/";

  // Browsers read "/\evil.com" and "/<tab>/evil.com" as another host, so let the URL parser decide.
  const url = new URL(path, ANY_ORIGIN);
  const isInternal = url.origin === ANY_ORIGIN && !url.pathname.startsWith("//");
  return isInternal ? url.pathname + url.search : "/";
}

export function signInPath(returnTo: string, reason?: "expired"): string {
  const params = new URLSearchParams();
  if (reason) params.set("reason", reason);
  if (returnTo !== "/") params.set("next", returnTo);
  return params.size > 0 ? `/sign-in?${params}` : "/sign-in";
}
