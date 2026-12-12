import { Button as UiButton } from "@/components/ui/button";
import { clsx } from "@/components/domain";

import { SCREENS, type ScreenConfig } from "./config";

export type NavOptionsProps = {
  className?: string;
  itemClassName?: string;
  disabled?: boolean;
  isOptionActive?: (option: ScreenConfig) => boolean;
  onSelect?: (option: ScreenConfig) => void;
};

export function NavOptions({
  disabled,
  className,
  itemClassName,
  isOptionActive,
  onSelect,
}: NavOptionsProps) {
  return (
    <ul className={className}>
      {SCREENS.map((screen, i) => (
        <UiButton
          variant="ghost"
          key={i}
          className={clsx(
            "w-full whitespace-nowrap",
            isOptionActive?.(screen) ? "" : "",
            itemClassName,
          )}
          disabled={disabled}
          onClick={() => onSelect?.(screen)}
        >
          {screen.label}
        </UiButton>
      ))}
    </ul>
  );
}
