// A cookie, so the server already renders the right width and the page does not jump on load.
export const SIDEBAR_PIN_COOKIE = "sidebar_pinned";

export function saveSidebarPin(isPinned: boolean): void {
  document.cookie = `${SIDEBAR_PIN_COOKIE}=${isPinned}; path=/; max-age=31536000; samesite=lax`;
}
