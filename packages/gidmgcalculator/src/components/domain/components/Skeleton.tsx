import type { ClassValue } from "clsx";
import { Skeleton as Primitive } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
export function Skeleton({
  className,
  ...rest
}: Omit<React.HTMLAttributes<HTMLDivElement>, "className"> & { className?: ClassValue }) {
  return <Primitive className={cn(className)} {...rest} />;
}
