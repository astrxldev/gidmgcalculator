import type { ClassValue } from "clsx";
import { cn } from "@/components/domain/utils";
import { ButtonGroup, type ButtonGroupItem, type ButtonGroupProps } from "../Button";
import { DialogHeader } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

export type ModalHeaderProps = {
  className?: ClassValue;
  withDivider?: boolean;
  children?: React.ReactNode;
};

export function ModalHeader({ className, children, withDivider }: ModalHeaderProps) {
  return (
    <DialogHeader className={cn("px-4 pt-4", className)}>{children}{withDivider && <Separator />}</DialogHeader>
  );
}

export type ModalActionsProps = Pick<ButtonGroupProps, "className" | "justify"> & {
  withDivider?: boolean;
  disabledConfirm?: boolean;
  focusConfirm?: boolean;
  /** Default true */
  showCancel?: boolean;
  /** For inside form */
  formId?: string;
  /** Default 'Cancel' */
  cancelText?: string;
  /** Default 'Confirm' */
  confirmText?: string;
  cancelButtonProps?: Omit<ButtonGroupItem, "text" | "onClick">;
  confirmButtonProps?: Omit<ButtonGroupItem, "text" | "onClick">;
  moreActions?: ButtonGroupItem[];
  onCancel?: () => void;
  onConfirm?: () => void;
};

export const ModalActions = ({
  className,
  justify = "end",
  withDivider,
  disabledConfirm,
  focusConfirm,
  showCancel = true,
  cancelText = "Cancel",
  confirmText = "Confirm",
  formId,
  cancelButtonProps,
  confirmButtonProps,
  moreActions = [],
  onCancel,
  onConfirm,
}: ModalActionsProps) => {
  const buttons: ButtonGroupItem[] = [
    ...moreActions,
    {
      children: confirmText,
      variant: "primary",
      type: formId ? "submit" : "button",
      form: formId,
      disabled: disabledConfirm,
      autoFocus: focusConfirm,
      onClick: onConfirm,
      ...confirmButtonProps,
    },
  ];

  if (showCancel) {
    buttons.unshift({
      children: cancelText,
      onClick: () => onCancel?.(),
      ...cancelButtonProps,
    });
  }

  return (
    <ButtonGroup
      className={cn("pt-4", withDivider && "border-t border-border/80", className)}
      justify={justify}
      buttons={buttons}
    />
  );
};
