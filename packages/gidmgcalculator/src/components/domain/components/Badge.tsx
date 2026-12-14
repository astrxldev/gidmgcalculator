import type { ClassValue } from "clsx";
import { Badge as Primitive } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
export type BadgeProps = {
  active?: boolean;
  className?: ClassValue;
  style?: React.CSSProperties;
  children: React.ReactNode;
};
export function Badge({ active, className, ...rest }: BadgeProps) {
  return active ? <Primitive variant="secondary" className={cn(className)} {...rest} /> : null;
}
