import { validCapsOfLevel } from "@/utils/level.utils";
import { ClassValue, cn } from "@/components/domain";
import { Button } from "@/components/ui/button";

export type LevelMenuProps = {
  classNames?: {
    root?: ClassValue;
    capColumn?: ClassValue;
  };
  level?: number;
  levelCap?: number;
  allLevelCaps?: number[];
  onSelectLevel?: (level: number) => void;
  onSelectLevelCap?: (levelCap: number) => void;
};

export function LevelMenu({
  classNames = {},
  level = 1,
  levelCap,
  allLevelCaps = [],
  onSelectLevel,
  onSelectLevelCap,
}: LevelMenuProps) {
  return (
    <div
      className={cn(
        "flex h-fit overflow-clip rounded-sm bg-secondary text-foreground",
        classNames.root,
      )}
    >
      <LevelOptions
        label="Level"
        className="grow custom-scrollbar border-r"
        options={allLevelCaps.concat(1)}
        selected={level}
        onSelect={onSelectLevel}
      />
      <LevelOptions
        label="Level cap"
        className={cn("shrink-0 custom-scrollbar", classNames.capColumn)}
        options={validCapsOfLevel(level, allLevelCaps)}
        selected={levelCap}
        onSelect={onSelectLevelCap}
      />
    </div>
  );
}

function LevelOptions({
  label,
  className,
  options,
  selected,
  onSelect,
}: {
  label: string;
  className: string;
  options: number[];
  selected?: number;
  onSelect?: (value: number) => void;
}) {
  return (
    <div className={className}>
      {options.map((value) => (
        <Button
          key={value}
          type="button"
          variant={value === selected ? "default" : "ghost"}
          aria-label={label + " " + value}
          aria-pressed={value === selected}
          className="flex w-full min-h-7 justify-end pr-2 tabular-nums"
          onClick={(event) => {
            event.stopPropagation();
            if (value !== selected) onSelect?.(value);
          }}
        >
          {value}
        </Button>
      ))}
    </div>
  );
}
