import type { ClassValue } from "clsx";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { OverlayProps } from "../Overlay";
export type DrawerProps = Pick<
  OverlayProps,
  "active" | "transitionDuration" | "closable" | "closeOnMaskClick" | "getContainer" | "onClose"
> & {
  className?: ClassValue;
  style?: React.CSSProperties;
  position?: "right" | "left";
  width?: string | number;
  destroyOnClose?: boolean;
  children: React.ReactNode;
};
export function Drawer({
  active,
  onClose,
  closable = true,
  closeOnMaskClick = true,
  className,
  style,
  position = "right",
  width = "20rem",
  children,
}: DrawerProps) {
  return (
    <Sheet
      open={active}
      onOpenChange={(open) => {
        if (!open && closable) onClose?.();
      }}
    >
      <SheetContent
        side={position}
        className={cn("overflow-auto", className)}
        style={{ width, ...style }}
        aria-describedby={undefined}
        onEscapeKeyDown={(event) => {
          if (!closable) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (!closable || !closeOnMaskClick) event.preventDefault();
        }}
      >
        <SheetTitle className="sr-only">Calculator panel</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  );
}
