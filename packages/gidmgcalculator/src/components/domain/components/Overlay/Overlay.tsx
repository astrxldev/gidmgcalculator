/** Shared control props for the shadcn Dialog and Sheet adapters. */
export type OverlayProps = {
  active?: boolean;
  state?: "open" | "close" | "hidden";
  closable?: boolean;
  closeOnMaskClick?: boolean;
  closeOnEscape?: boolean;
  transitionDuration?: number;
  onClose?: () => void;
  onTransitionEnd?: (open: boolean) => void;
  getContainer?: () => HTMLElement | null;
};
