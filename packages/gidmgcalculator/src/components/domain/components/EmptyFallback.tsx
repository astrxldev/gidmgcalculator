import { cn } from "@/lib/utils";
import type { ClassValue } from "clsx";
import { Empty, EmptyHeader, EmptyDescription } from "@/components/ui/empty";
type Props = Omit<React.ComponentProps<"div">, "className"> & {
  className?: ClassValue;
  containerCls?: string;
  messageCls?: ClassValue;
  message: React.ReactNode;
};
export function EmptyFallback({
  className,
  message,
  children,
  containerCls,
  messageCls,
  ...rest
}: Props) {
  return (
    <div className={containerCls}>
      <div className={cn("peer", className)} {...rest}>
        {children}
      </div>
      <Empty className={cn("hidden peer-empty:flex", messageCls)}>
        <EmptyHeader>
          <EmptyDescription>{message}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
