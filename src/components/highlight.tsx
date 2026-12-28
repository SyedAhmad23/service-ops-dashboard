"use client";

import { useState, type ReactNode } from "react";

/** Briefly tints its content when `value` changes. The first value shown is not a change. */
export function Highlight({ value, children }: { value: string | number; children: ReactNode }) {
  const [shown, setShown] = useState({ value, changes: 0 });
  if (shown.value !== value) setShown({ value, changes: shown.changes + 1 });

  return (
    // A new key restarts the animation for each change.
    <span
      key={shown.changes}
      className={shown.changes > 0 ? "rounded-xs motion-safe:animate-live-change" : undefined}
    >
      {children}
    </span>
  );
}
