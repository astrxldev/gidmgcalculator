import type { ModalProps } from "@/components/domain";

export const SETUP_PORTER_MODAL_PROPS = {
  preset: "small",
  className: "bg-card",
} as const satisfies Omit<ModalProps, "children">;
