import type { ClassValue } from "clsx";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
export type LoadingSpinProps = {
  className?: ClassValue;
  style?: React.CSSProperties;
  active?: boolean;
  size?: "small" | "medium" | "large";
};
export function LoadingSpin({
  className,
  active = true,
  size = "medium",
  ...rest
}: LoadingSpinProps) {
  return active ? (
    <Spinner
      className={cn(
        size === "large" ? "size-8" : size === "small" ? "size-4" : "size-5",
        className,
      )}
      {...rest}
    />
  ) : null;
}
