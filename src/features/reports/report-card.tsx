import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

type ReportCardProps = {
  title: string;
  description: string;
  legend?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function ReportCard({ title, description, legend, className, children }: ReportCardProps) {
  return (
    <Card className={cn("flex min-w-0 flex-col", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 pt-4 pb-4">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-0.5 text-muted-foreground">{description}</p>
        </div>
        {legend}
      </div>
      {children}
    </Card>
  );
}

export function Legend({ items }: { items: { name: string; colour: string }[] }) {
  return (
    <ul aria-label="Colours" className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
      {items.map(({ name, colour }) => (
        <li key={name} className="flex items-center gap-1.5">
          <span aria-hidden className={cn("size-2.5 rounded-xs", colour)} />
          {name}
        </li>
      ))}
    </ul>
  );
}
