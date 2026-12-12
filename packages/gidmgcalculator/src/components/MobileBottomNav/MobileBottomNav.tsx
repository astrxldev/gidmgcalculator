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
    <div className="flex items-center border-t bg-background p-2">
      <Tabs
        className="min-w-0 flex-1"
        value={value}
        onValueChange={(next) => {
          const index = options.findIndex((option) => option.value === next);
          if (index >= 0) onSelect(options[index], index);
        }}
      >
        <TabsList className="w-full">
          {options.map((option) => (
            <TabsTrigger key={option.value} value={option.value} id={option.id}>
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {extraEnd}
    </div>
  );
}
