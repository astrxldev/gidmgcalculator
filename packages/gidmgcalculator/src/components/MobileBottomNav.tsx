import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
export type MobileBottomNavOption<T extends string> = {
  id?: string;
  label: React.ReactNode;
  value: T;
};
export type MobileBottomNavProps<T extends string> = {
  value: T;
  options: MobileBottomNavOption<T>[];
  extraEnd?: React.ReactNode;
  onSelect: (option: MobileBottomNavOption<T>, index: number) => void;
};
export function MobileBottomNav<T extends string>({
  value,
  options,
  extraEnd,
  onSelect,
}: MobileBottomNavProps<T>) {
  return (
    <div className="flex shrink-0 items-center border-t bg-background px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
      <Tabs
        className="min-w-0 flex-1"
        value={value}
        onValueChange={(next) => {
          const index = options.findIndex((option) => option.value === next);
          if (index >= 0) onSelect(options[index], index);
        }}
      >
        <TabsList className="w-full group-data-horizontal/tabs:h-12">
          {options.map((option) => (
            <TabsTrigger
              className="min-w-0 px-1 text-xs max-[360px]:text-[11px] data-active:text-primary dark:data-active:text-primary"
              key={option.value}
              value={option.value}
              id={option.id}
            >
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {extraEnd}
    </div>
  );
}
