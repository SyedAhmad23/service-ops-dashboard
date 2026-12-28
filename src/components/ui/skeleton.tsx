import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block rounded bg-line motion-safe:animate-pulse", className)}
    />
  );
}
