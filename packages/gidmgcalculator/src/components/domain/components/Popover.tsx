import type { ClassValue } from "clsx";

/** Compatibility props consumed by the shadcn PopoverAction composition. */
export type PopoverProps = Omit<React.HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: ClassValue;
  active?: boolean;
  withTooltipStyle?: boolean;
  origin?: string;
};
