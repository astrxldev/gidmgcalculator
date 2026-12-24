import type { ClassValue } from "clsx";
import { Toggle } from "@/components/ui/toggle";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ItemCaseProps = Omit<React.ComponentProps<"div">, "children" | "className"> & {
  className?: ClassValue;
  selected?: boolean;
  muted?: boolean;
  children: (className: string, imgCls: string) => React.ReactNode;
};
export function ItemCase({ className, selected, muted, children, ...rest }: ItemCaseProps) {
  return (
    <div className={cn(className)} {...rest}>
      {muted ? (
        <Card size="sm">{children("", "")}</Card>
      ) : (
        <Toggle
          variant="outline"
          pressed={!!selected}
          className="h-auto w-full p-0 aria-pressed:ring-2 aria-pressed:ring-primary"
          aria-label={rest["aria-label"] || rest.title || "Select item"}
        >
          {children("w-full", "")}
        </Toggle>
      )}
    </div>
  );
}
