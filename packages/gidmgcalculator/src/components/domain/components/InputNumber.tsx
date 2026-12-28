import { Input as UiInput } from "@/components/ui/input";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import type { ClassValue } from "clsx";
import { forwardRef, useEffect, useState } from "react";
import { round } from "ron-utils";

import { cn } from "@/components/domain/utils";


type Size = "small" | "medium";

const classBySize: Record<Size, string> = {
  small: "py-1 px-2",
  medium: "py-1.5 px-2",
};

export type InputNumberProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "defaultValue" | "size" | "max" | "min" | "onChange"
> & {
  className?: ClassValue;
  unstyled?: boolean;
  transparent?: boolean;
  size?: Size;
  value?: number;
  defaultValue?: number;
  /** Default 9999 */
  max?: number;
  showMaxPlaceholder?: boolean;
  /** Default 0 */
  min?: number;
  /** Default 0 */
  maxDecimalDigits?: number;
  stepper?: boolean;
  onChange?: (value: number) => void;
};

export const InputNumber = forwardRef<HTMLInputElement, InputNumberProps>((props, ref) => {
  const {
    className,
    unstyled,
    transparent,
    size = "small",
    value,
    defaultValue = 0,
    min = 0,
    max = 9999,
    showMaxPlaceholder = false,
    maxDecimalDigits = 0,
    stepper = false,
    onBlur,
    onKeyDown,
    onChange,
    ...nativeProps
  } = props;
  const [localValue, setLocalValue] = useState(`${value ?? defaultValue}`);

  useEffect(() => {
    if (value !== undefined && localValue !== "-" && value !== +localValue) {
      setLocalValue(`${value}`);
    }
  }, [value]);

  const updateValue = (newLocalValue: string, newValue: number) => {
    if (newLocalValue !== localValue) {
      setLocalValue(newLocalValue);
    }
    if (value === undefined || newValue !== value) {
      onChange?.(newValue);
    }
  };

  const current = Number(localValue) || 0;
  const step = Number(nativeProps.step) || 1;
  const adjust = (direction: number, large: boolean) => {
    if (nativeProps.disabled || nativeProps.readOnly) return;
    const next = round(current + direction * step * (large ? 10 : 1), maxDecimalDigits);
    const bounded = Math.min(max, Math.max(min, next));
    updateValue(String(bounded), bounded);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;

    if (stepper && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      adjust(e.key === "ArrowUp" ? 1 : -1, e.shiftKey);
      return;
    }

    if (
      ["ArrowRight", "ArrowLeft", "Backspace", "Delete", "Home", "End", "Tab"].includes(e.key) ||
      !isNaN(+e.key) ||
      (e.key === "." && maxDecimalDigits) ||
      (e.key === "-" && min < 0)
    ) {
      return;
    }
    e.preventDefault();
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value === "0") {
      e.target.setSelectionRange(0, 20);
    }

    // input.type = "text";
    // input.setSelectionRange(0, 20);
    // input.type = "number";

    props.onFocus?.(e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    let newLocalValue: string | undefined;
    let newValue: number | undefined;

    switch (input) {
      case "":
        newLocalValue = "0";
        newValue = 0;
        break;
      case ".":
      case "0.":
        newLocalValue = "0.";
        newValue = 0;
        break;
      case "-":
      case "0-":
        newLocalValue = "-";
        newValue = 0;
        break;
      case "-0":
        newLocalValue = "-0";
        newValue = 0;
        break;
      default: {
        const numInput = +input;

        if (!isNaN(numInput)) {
          const dotIndex = input.indexOf(".");

          if (dotIndex !== -1) {
            const roundedInput = round(numInput, maxDecimalDigits);
            newLocalValue = `${roundedInput}${dotIndex === input.length - 1 ? "." : ""}`;
            newValue = roundedInput;
          } else {
            newLocalValue = `${numInput}`;
            newValue = numInput;
          }
        }
      }
    }

    if (
      newValue !== undefined &&
      newLocalValue !== undefined &&
      newValue >= min &&
      newValue <= max
    ) {
      updateValue(newLocalValue, newValue);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    onBlur?.(e);

    if (localValue === "-" || localValue === "-0") {
      updateValue("0", 0);
    } else if (localValue.slice(-1) === ".") {
      const newLocalValue = localValue.slice(0, -1);
      updateValue(newLocalValue, +newLocalValue);
    }
  };

  const Input = stepper ? InputGroupInput : UiInput;
  const field = (
    <Input
      ref={ref}
      {...nativeProps}
      type="text"
      inputMode="decimal"
      role={stepper ? "spinbutton" : nativeProps.role}
      aria-valuemin={stepper ? min : undefined}
      aria-valuemax={stepper ? max : undefined}
      aria-valuenow={stepper ? current : undefined}
      className={cn("text-right", stepper ? "h-full px-1.5 tabular-nums" : className)}
      placeholder={showMaxPlaceholder ? String(max) : nativeProps.placeholder}
      value={showMaxPlaceholder && localValue === "0" ? "" : localValue}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onChange={handleChange}
    />
  );

  if (!stepper) return field;

  return (
    <InputGroup className={cn("w-24 shrink-0 max-sm:h-12", className)}>
      {field}
      <div className="grid h-full w-6 shrink-0 grid-rows-2 overflow-hidden rounded-r-lg border-l max-sm:w-8">
        {[1, -1].map((direction) => {
          const increase = direction > 0;
          const Icon = increase ? ChevronUpIcon : ChevronDownIcon;
          const atLimit = increase ? current >= max : current <= min;
          return (
            <InputGroupButton
              key={direction}
              size="icon-xs"
              tabIndex={-1}
              aria-label={increase ? "Increase value" : "Decrease value"}
              aria-disabled={atLimit || nativeProps.disabled || nativeProps.readOnly}
              className="size-full rounded-none text-muted-foreground hover:text-foreground aria-disabled:opacity-30"
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                if (!atLimit) adjust(direction, event.shiftKey);
              }}
            >
              <Icon className="size-3.5" />
            </InputGroupButton>
          );
        })}
      </div>
    </InputGroup>
  );
});
