import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

// Next.js re-renders useSearchParams after pushState and replaceState. This does the same in tests.
for (const method of ["pushState", "replaceState"] as const) {
  const original = window.history[method].bind(window.history);
  window.history[method] = (...args) => {
    original(...args);
    listeners.forEach((notify) => notify());
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSearchParams(): URLSearchParams {
  return new URLSearchParams(useSyncExternalStore(subscribe, () => window.location.search));
}
