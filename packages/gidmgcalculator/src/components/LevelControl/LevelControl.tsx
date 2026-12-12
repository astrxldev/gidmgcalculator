import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ChevronDownSvg, ClassValue, cn } from "@/components/domain";

import { useControllableState } from "@/hooks/useControllableState";
import { Level } from "@/types";
import { splitLevel, validCapsOfLevel } from "@/utils/level.utils";
import { LevelMenu, LevelMenuProps } from "./LevelMenu";

export type LevelControlProps = Pick<LevelMenuProps, "allLevelCaps"> & {
  className?: ClassValue;
  menuCls?: LevelMenuProps["classNames"];
  value?: Level;
  defaultValue?: Level;
  onChange?: (newLevel: Level) => void;
};

export function LevelControl({
  className,
  menuCls,
  value,
  defaultValue = "1/20",
  allLevelCaps = [],
  onChange,
}: LevelControlProps) {
  const [level, setLevel] = useControllableState({
    defaultProp: defaultValue,
    prop: value,
    onChange,
  });

  const { bareLv, lvCap } = splitLevel(level);

  const handleChange = (values: { level?: number; lvCap?: number }) => {
    const newLv = values.level ?? bareLv;
    const newLvCap = values.lvCap ?? lvCap;

    setLevel(`${newLv}/${newLvCap}` as Level);
  };

  const handleLevelChange = (newLevel: number) => {
    const possibleLvCaps = validCapsOfLevel(newLevel, allLevelCaps);

    if (possibleLvCaps.includes(lvCap)) {
      handleChange({ level: newLevel });
      return;
    }

    handleChange({
      level: newLevel,
      lvCap: possibleLvCaps[1] ?? possibleLvCaps[0],
    });
  };

  const handleSelectLvCap = (lvCap: number) => {
    handleChange({ lvCap });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("justify-between", className)}
          aria-label="Character level"
        >
          {level}
          <ChevronDownSvg />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <LevelMenu
          classNames={menuCls}
          level={bareLv}
          levelCap={lvCap}
          allLevelCaps={allLevelCaps}
          onSelectLevel={handleLevelChange}
          onSelectLevelCap={handleSelectLvCap}
        />
      </PopoverContent>
    </Popover>
  );
}
