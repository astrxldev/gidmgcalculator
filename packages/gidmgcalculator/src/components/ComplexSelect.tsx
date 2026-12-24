import { useState } from "react";
import { ChevronsUpDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Command, CommandList, CommandGroup, CommandItem } from "@/components/ui/command";
export type ComplexSelectOption<TValue extends string | number> = {
  label: React.ReactNode;
  value: TValue;
  renderActions?: (args: { closeSelect: () => void }) => React.JSX.Element;
};
type Props<TValue extends string | number> = {
  className?: string;
  selectId: string;
  value?: TValue;
  options?: ComplexSelectOption<TValue>[];
  onChange?: (value: TValue) => void;
  footer?: (close: () => void) => React.ReactNode;
  onToggleDropdown?: (open: boolean) => void;
};
export function ComplexSelect<TValue extends string | number>({
  className,
  selectId,
  value,
  options = [],
  onChange,
  footer,
  onToggleDropdown,
}: Props<TValue>) {
  const [open, setOpen] = useState(false);
  const changeOpen = (next: boolean) => {
    setOpen(next);
    onToggleDropdown?.(next);
  };
  return (
    <Popover modal open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <Button
          id={selectId}
          role="combobox"
          aria-expanded={open}
          variant="outline"
          className={className}
        >
          {options.find((item) => item.value === value)?.label ?? "Select"}
          <ChevronsUpDownIcon data-icon="inline-end" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0">
        <Command>
          <CommandList>
            <CommandGroup>
              {options.map((option) => (
                <div key={option.value}>
                  <CommandItem
                    value={String(option.value)}
                    onSelect={() => {
                      onChange?.(option.value);
                      changeOpen(false);
                    }}
                  >
                    {option.label}
                  </CommandItem>
                  {option.renderActions?.({ closeSelect: () => changeOpen(false) })}
                </div>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
        {footer?.(() => changeOpen(false))}
      </PopoverContent>
    </Popover>
  );
}
