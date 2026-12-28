import type { ClassValue } from "clsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
export type IconSelectOption<T> = { title?: string; value: T; icon: React.JSX.Element };
export type IconSelectProps<T> = {
  className?: ClassValue;
  classNames?: { item?: ClassValue; selected?: ClassValue };
  size?: "medium" | "large";
  options: IconSelectOption<T>[];
  values: T[];
  onSelect?: (value: T, selected: boolean) => void;
};
export function IconSelect<T>({
  className,
  classNames,
  size,
  options,
  values,
  onSelect,
}: IconSelectProps<T>) {
  return (
    <ToggleGroup
      type="multiple"
      variant="outline"
      className={cn(size === "large" && "w-full flex-wrap gap-1.5", className)}
      value={options.flatMap((item, i) => (values.includes(item.value) ? [String(i)] : []))}
      onValueChange={(next) => {
        options.forEach((option, i) => {
          const selected = values.includes(option.value);
          if (next.includes(String(i)) !== selected) onSelect?.(option.value, selected);
        });
      }}
    >
      {options.map((option, i) => (
        <ToggleGroupItem
          key={i}
          value={String(i)}
          aria-label={option.title ?? String(option.value)}
          title={option.title}
          className={cn(
            size === "large" && "size-11 min-w-0 px-1 data-[state=on]:border-foreground",
            classNames?.item,
          )}
        >
          {option.icon}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
