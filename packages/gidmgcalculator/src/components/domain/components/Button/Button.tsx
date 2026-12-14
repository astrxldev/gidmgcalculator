import type { ButtonHTMLAttributes, Ref } from "react";
import type { ClassValue } from "clsx";
import { XIcon } from "lucide-react";
import { Button as Primitive } from "@/components/ui/button";
import { cn } from "@/lib/utils";
/** Input aliases retained for calculator actions; visual variants come from shadcn Button. */
type ButtonVariant = "default" | "primary" | "danger" | "active";
type ButtonShape = "rounded" | "square";
type ButtonSize = "small" | "medium" | "large";

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  refProp?: Ref<HTMLButtonElement>;
  className?: ClassValue;
  variant?: ButtonVariant | "custom";
  shape?: ButtonShape | "custom";
  size?: ButtonSize | "custom";
  boneOnly?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "start" | "end";
  withShadow?: boolean;
};
export function Button({
  variant = "default",
  shape,
  size = "medium",
  boneOnly,
  icon,
  iconPosition = "start",
  withShadow,
  children,
  className,
  refProp,
  ...rest
}: ButtonProps) {
  const mappedVariant =
    boneOnly || variant === "custom"
      ? "ghost"
      : variant === "danger"
        ? "destructive"
        : variant === "primary" || variant === "active"
          ? "default"
          : "secondary";
  const mappedSize = children
    ? size === "small"
      ? "sm"
      : size === "large"
        ? "lg"
        : "default"
    : size === "small"
      ? "icon-sm"
      : size === "large" ? "icon-lg" : "icon";
  return (
    <Primitive
      ref={refProp}
      type="button"
      variant={mappedVariant}
      size={mappedSize}
      className={cn(
        shape === "rounded" && "rounded-full",
        shape === "square" && "rounded-none",
        withShadow === true && "shadow-sm",
        withShadow === false && "shadow-none",
        className,
      )}
      aria-label={children == null ? rest.title : undefined}
      {...rest}
    >
      {icon && iconPosition === "start" && <span data-icon="inline-start">{icon}</span>}
      {children}
      {icon && iconPosition === "end" && <span data-icon="inline-end">{icon}</span>}
    </Primitive>
  );
}
export type CloseButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  className?: ClassValue;
  boneOnly?: boolean;
  size?: ButtonSize;
};
export function CloseButton({ className, boneOnly, size, ...rest }: CloseButtonProps) {
  return (
    <Button
      aria-label="Close"
      variant="custom"
      icon={<XIcon />}
      size={size}
      className={className}
      {...rest}
    />
  );
}
