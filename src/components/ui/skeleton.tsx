import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block overflow-hidden rounded-md bg-border motion-safe:after:absolute motion-safe:after:inset-0 motion-safe:after:animate-shimmer motion-safe:after:bg-linear-to-r motion-safe:after:from-transparent motion-safe:after:via-card/70 motion-safe:after:to-transparent",
        className,
      )}
    />
  );
}
