import { useState } from "react";
import type { PopoverProps } from "@/components/domain";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
type Props = Omit<PopoverProps, "children" | "active" | "content"> & {
  content: React.ReactNode | ((props: { handleClose: () => void }) => React.ReactNode);
  children: (props: {
    onClick: (event: React.MouseEvent<HTMLElement>) => void;
  }) => React.ReactElement;
};
export function PopoverAction({
  content,
  children,
  className,
  origin,
  withTooltipStyle,
  ...rest
}: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children({ onClick: () => {} })}</PopoverTrigger>
      <PopoverContent align="end" className={cn("w-auto p-2", className)} {...rest}>
        {typeof content === "function" ? content({ handleClose: () => setOpen(false) }) : content}
      </PopoverContent>
    </Popover>
  );
}
