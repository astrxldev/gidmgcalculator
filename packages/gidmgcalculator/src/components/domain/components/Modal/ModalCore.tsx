import { useEffect } from "react";
import type { ClassValue } from "clsx";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { OverlayProps } from "../Overlay";
export const LARGE_HEIGHT_CLS = "h-[90dvh] max-h-192";
export type ModalControl = { active?: boolean; onClose?: () => void };
export type ModalCoreProps = ModalControl &
  Pick<
    OverlayProps,
    | "state"
    | "transitionDuration"
    | "closable"
    | "closeOnMaskClick"
    | "closeOnEscape"
    | "onTransitionEnd"
  > & {
    accessibleTitle?: string | false;
    preset?: "small" | "large" | "custom";
    centered?: boolean;
    id?: string;
    className?: ClassValue;
    style?: React.CSSProperties;
    children: React.ReactNode | (() => React.JSX.Element | null);
  };
export function ModalCore({
  accessibleTitle = "Calculator dialog",
  active,
  state,
  onClose,
  closable = true,
  closeOnMaskClick = true,
  closeOnEscape = true,
  onTransitionEnd,
  preset,
  className,
  children,
  id,
  style,
}: ModalCoreProps) {
  const open = state ? state === "open" : !!active;
  useEffect(() => {
    onTransitionEnd?.(open);
  }, [open]);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && closable) onClose?.();
      }}
    >
      <DialogContent
        id={id}
        aria-describedby={undefined}
        showCloseButton={false}
        className={cn(
          "flex max-h-[95dvh] flex-col gap-0 overflow-hidden p-0",
          preset === "large"
            ? "w-[95vw] sm:max-w-5xl h-[90dvh]"
            : preset === "small"
              ? "sm:max-w-sm"
              : "sm:max-w-fit",
          className,
        )}
        style={style}
        onEscapeKeyDown={(event) => {
          if (!closable || !closeOnEscape) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (!closable || !closeOnMaskClick) event.preventDefault();
        }}
      >
        {accessibleTitle && <DialogTitle className="sr-only">{accessibleTitle}</DialogTitle>}
        {typeof children === "function" ? children() : children}
      </DialogContent>
    </Dialog>
  );
}
