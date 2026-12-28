const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function formatRelativeTime(isoTime: string, now: number): string {
  const age = now - Date.parse(isoTime);
  if (age < MINUTE) return "just now";
  if (age < HOUR) return `${Math.floor(age / MINUTE)} min ago`;
  if (age < DAY) return `${Math.floor(age / HOUR)} hr ago`;
  const days = Math.floor(age / DAY);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

export function formatExactTime(isoTime: string): string {
  return new Date(isoTime).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "medium" });
}
