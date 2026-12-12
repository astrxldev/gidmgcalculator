import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { OverlayProps } from "../Overlay";
export type BottomSheetProps = Pick<
  OverlayProps,
  "active" | "transitionDuration" | "closable" | "closeOnMaskClick" | "onClose"
> & {
  title: React.ReactNode;
  bodyCls?: string;
  height?: "auto" | "30%" | "50%" | "70%" | "90%";
  children?: React.ReactNode;
};
export function BottomSheet({
  title,
  bodyCls,
  height,
  children,
  active,
  onClose,
  closable = true,
  closeOnMaskClick = true,
}: BottomSheetProps) {
  return (
    <Sheet
      open={active}
      onOpenChange={(open) => {
        if (!open && closable) onClose?.();
      }}
    >
      <SheetContent
        side="bottom"
        aria-describedby={undefined}
        style={{ height, maxHeight: "95dvh" }}
        onInteractOutside={(event) => {
          if (!closable || !closeOnMaskClick) event.preventDefault();
        }}
        onEscapeKeyDown={(event) => {
          if (!closable) event.preventDefault();
        }}
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <div className={cn("min-h-0 overflow-auto p-4", bodyCls)}>{children}</div>
      </SheetContent>
    </Sheet>
  );
}
