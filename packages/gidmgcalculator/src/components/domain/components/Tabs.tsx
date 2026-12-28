import type { ClassValue } from "clsx";
import { Tabs as Primitive, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
export type TabItemProps = Omit<React.ComponentProps<"button">, "children" | "value">;
export type TabItem<T> = { label: string; value: T; props?: TabItemProps };
export type TabsProps<V, T extends TabItem<V> = TabItem<V>> = Omit<
  React.ComponentProps<"div">,
  "onChange" | "prefix" | "className" | "defaultValue" | "dir"
> & {
  className?: ClassValue;
  itemClassName?: ClassValue;
  variant?: "primary" | "secondary" | "line";
  size?: "sm" | "md" | "lg";
  prefix?: React.ReactNode;
  items: T[];
  value: V;
  onChange?: (value: V, tab: T) => void;
};
export function Tabs<V extends string | number, T extends TabItem<V> = TabItem<V>>({
  className,
  itemClassName,
  variant,
  size,
  prefix,
  items,
  value,
  onChange,
  ...rest
}: TabsProps<V, T>) {
  return (
    <Primitive
      value={String(value)}
      onValueChange={(next) => {
        const tab = items.find((item) => String(item.value) === next);
        if (tab) onChange?.(tab.value, tab);
      }}
      className={cn("flex-row items-center", className)}
      {...rest}
    >
      {prefix}
      <TabsList
        variant={variant === "line" ? "line" : "default"}
        className={cn(
          "max-w-full",
          variant === "line" ? "group-data-horizontal/tabs:h-10" : "h-auto flex-wrap",
        )}
      >
        {items.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={String(tab.value)}
            {...tab.props}
            className={cn(itemClassName, tab.props?.className)}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Primitive>
  );
}
