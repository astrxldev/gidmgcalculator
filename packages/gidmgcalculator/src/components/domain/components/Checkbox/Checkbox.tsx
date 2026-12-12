import { useId } from "react";
import type { ClassValue } from "clsx";
import { Checkbox as Primitive } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
export type CheckboxProps = {
  className?: ClassValue;
  name?: string;
  size?: "small" | "medium";
  defaultChecked?: boolean;
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
  onChange?: (checked: boolean) => void;
};
export function Checkbox({
  className,
  size,
  indeterminate,
  children,
  onChange,
  checked,
  ...rest
}: CheckboxProps) {
  const id = useId();
  return (
    <label htmlFor={id} className={cn("inline-flex items-center gap-2 text-sm", className)}>
      <Primitive
        id={id}
        checked={indeterminate ? "indeterminate" : checked}
        onCheckedChange={(value) => onChange?.(value === true)}
        {...rest}
      />
      {children}
    </label>
  );
}
