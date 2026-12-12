import type { ModalControl } from "../Modal";
import { Modal } from "../Modal";
import { Button } from "../Button";
import type { ModalActionsProps } from "../Modal/modal-components";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

export type ConfirmModalBodyProps = Omit<ModalActionsProps, "className" | "justify" | "formId"> & {
  danger?: boolean;
  message: string | React.JSX.Element;
};
function ConfirmModalBody({ message, ...actions }: ConfirmModalBodyProps) {
  return (
    <>
      <div>{message}</div>
      <Modal.Actions {...actions} />
    </>
  );
}
function ConfirmModal({
  active,
  onClose,
  onCancel,
  onConfirm,
  message,
  danger,
  disabledConfirm,
  focusConfirm,
  cancelText = "Cancel",
  confirmText = "Confirm",
  showCancel = true,
  cancelButtonProps,
  confirmButtonProps,
  moreActions = [],
}: ConfirmModalBodyProps & ModalControl) {
  return (
    <AlertDialog
      open={!!active}
      onOpenChange={(open) => {
        if (!open) onClose?.();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{danger ? "Remove this item?" : "Confirm action"}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div>{message}</div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          {showCancel && (
            <AlertDialogCancel
              disabled={cancelButtonProps?.disabled}
              onClick={(event) => {
                onCancel?.();
                if (!event.defaultPrevented) onClose?.();
              }}
            >
              {cancelButtonProps?.children ?? cancelText}
            </AlertDialogCancel>
          )}
          {moreActions.map((action, index) => (
            <Button key={index} {...action} />
          ))}
          <AlertDialogAction
            variant={danger ? "destructive" : "default"}
            disabled={disabledConfirm || confirmButtonProps?.disabled}
            autoFocus={focusConfirm}
            onClick={(event) => {
              onConfirm?.();
              if (!event.defaultPrevented) onClose?.();
            }}
          >
            {confirmButtonProps?.children ?? confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
ConfirmModal.Body = ConfirmModalBody;
export { ConfirmModal };
