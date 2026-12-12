import type { ClassValue } from "clsx";
import { Alert as Primitive, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { InfoIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
export type AlertProps = {
  className?: ClassValue;
  style?: React.CSSProperties;
  type: "info" | "success" | "error" | "warn";
  content: React.ReactNode;
  onClose?: () => void;
};
export function Alert({ className, type, content, onClose, style }: AlertProps) {
  return (
    <Primitive
      variant={type === "error" ? "destructive" : "default"}
      className={cn(className)}
      style={style}
    >
      <InfoIcon />
      <AlertDescription>{content}</AlertDescription>
      {onClose && (
        <Button variant="ghost" size="icon-sm" aria-label="Dismiss" onClick={onClose}>
          <XIcon />
        </Button>
      )}
    </Primitive>
  );
}
