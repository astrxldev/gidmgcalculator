import { useState } from "react";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/ui/select";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import type { SelectCoreProps, SelectValueType } from "./types";
export function SelectCore<
  TValue extends SelectValueType = SelectValueType,
  TData extends Record<string, unknown> = Record<string, unknown>,
>({
  className,
  dropdownCls,
  size,
  align,
  arrowAt,
  transparent,
  showAllOptions,
  options = [],
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  showSearch,
  id,
  open: openProp,
}: SelectCoreProps<TValue, TData>) {
  const [local, setLocal] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const selected = value ?? local;
  const change = (index: string) => {
    const option = options[Number(index)];
    if (option) {
      setLocal(option.value);
      onChange?.(option.value, option);
    }
    setOpen(false);
  };
  const index = options.findIndex((option) => option.value === selected);
  if (showSearch)
    return (
      <Popover open={openProp ?? open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            role="combobox"
            aria-expanded={open}
            variant="outline"
            disabled={disabled}
            className={cn("justify-between", className)}
          >
            {options[index]?.label ?? placeholder ?? "Select"}
            <ChevronsUpDownIcon data-icon="inline-end" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className={cn("w-72 p-0", dropdownCls)}>
          <Command>
            <CommandInput placeholder="Search…" />
            <CommandList>
              <CommandEmpty>No results.</CommandEmpty>
              <CommandGroup>
                {options.map((option, i) => (
                  <CommandItem
                    key={i}
                    value={String(option.label)}
                    disabled={option.disabled}
                    onSelect={() => change(String(i))}
                  >
                    {option.label}
                    {index === i && <CheckIcon />}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  return (
    <Select
      open={openProp}
      value={index >= 0 ? String(index) : undefined}
      onValueChange={change}
      disabled={disabled}
    >
      <SelectTrigger id={id} className={cn("min-w-16", className)}>
        <SelectValue placeholder={placeholder ?? "Select"} />
      </SelectTrigger>
      <SelectContent className={cn(dropdownCls)}>
        <SelectGroup>
          {options.map((option, i) => (
            <SelectItem key={i} value={String(i)} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
