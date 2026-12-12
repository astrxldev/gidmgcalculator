import { forwardRef, useState } from "react";
import type { ClassValue } from "clsx";
import { Input as Primitive } from "@/components/ui/input";
import { cn } from "@/lib/utils";
export type InputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "className" | "type" | "size" | "value" | "onChange"
> & {
  className?: ClassValue;
  size?: "small" | "medium" | "large";
  unstyled?: boolean;
  value?: string;
  onChange?: (value: string) => void;
};
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, size, unstyled, value, defaultValue, onChange, ...rest }, ref) => {
    const [local, setLocal] = useState(defaultValue ?? "");
    return (
      <Primitive
        ref={ref}
        className={cn(className)}
        value={value ?? local}
        onChange={(event) => {
          setLocal(event.target.value);
          onChange?.(event.target.value);
        }}
        {...rest}
      />
    );
  },
);
