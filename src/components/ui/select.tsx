import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import { cn } from "@/lib/cn";

type SelectProps<Value extends string> = {
  id: string;
  value: Value;
  options: { value: Value; label: string }[];
  onChange: (value: Value) => void;
  className?: string;
};

export function Select<Value extends string>({
  id,
  value,
  options,
  onChange,
  className,
}: SelectProps<Value>) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onChange}>
      <SelectPrimitive.Trigger
        id={id}
        className={cn(
          "group flex h-9 items-center justify-between gap-2 rounded-md border border-input bg-card pr-2.5 pl-3 text-foreground transition-colors hover:bg-muted data-[state=open]:border-primary",
          className,
        )}
      >
        <SelectPrimitive.Value />
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          collisionPadding={8}
          className="z-40 min-w-(--radix-select-trigger-width) rounded-lg border border-border bg-card p-1 text-foreground shadow-lg motion-safe:animate-menu-open"
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="flex h-8 cursor-pointer items-center justify-between gap-3 rounded-md pr-2 pl-2.5 tabular-nums outline-none select-none data-[highlighted]:bg-accent data-[state=checked]:font-semibold"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <CheckIcon className="size-4" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
