import { toast } from "sonner";
import type { NotificatioProps } from "./notification.types";
const show =
  (type: "info" | "success" | "error" | "warning") =>
  ({ content, duration = 3 }: NotificatioProps) =>
    toast[type](content, { duration: duration * 1000 }) as number;
export const notification = {
  info: show("info"),
  success: show("success"),
  error: show("error"),
  warn: show("warning"),
  destroy: (id?: number | "ALL") => toast.dismiss(id === "ALL" ? undefined : id),
};
