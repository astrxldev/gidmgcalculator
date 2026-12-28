import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { getMonsters } from "@/services/app-data";
import type { AppMonster } from "@/types";

type ComboBoxProps = {
  target: AppMonster;
  onSelectMonster: (monster: AppMonster) => void;
};

export function ComboBox({ target, onSelectMonster }: ComboBoxProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          aria-label={`Enemy: ${target.title}`}
          className="w-full min-w-0 justify-between max-sm:h-11"
        >
          <span className="truncate">{target.title}</span>
          <ChevronDownIcon className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={12}
        className="w-88 max-w-[calc(100vw-2rem)] p-0"
      >
        <Command label="Enemy" className="max-h-(--radix-popover-content-available-height)">
          <CommandInput placeholder="Search enemies" aria-label="Search enemies" />
          <CommandList>
            <CommandEmpty>No enemies found</CommandEmpty>
            {getMonsters().map((monster) => (
              <CommandItem
                key={monster.code}
                value={monster.title}
                keywords={monster.names}
                data-checked={monster.code === target.code}
                className="max-sm:min-h-11"
                onSelect={() => {
                  if (monster.code !== target.code) onSelectMonster(monster);
                  setOpen(false);
                }}
              >
                <div className="min-w-0">
                  <p className="font-medium">{monster.title}</p>
                  {monster.subtitle && <p className="text-xs">{monster.subtitle}</p>}
                  {monster.names && (
                    <p className="text-xs text-muted-foreground">{monster.names.join(", ")}</p>
                  )}
                </div>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
