import { validCapsOfLevel } from "@/utils/level.utils";
import { ClassValue, clsx, cn } from "@/components/domain";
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
  const lvOptions = allLevelCaps.concat(1);
  const selectedLv = lvOptions.includes(level) ? level : undefined;
  const lvCapOptions = validCapsOfLevel(level, allLevelCaps);

  const handleSelectLv = (newLevel: number) => {
    if (newLevel !== level) {
      onSelectLevel?.(newLevel);
    }
  };

  return (
    <div
      className={cn(
        "h-fit flex bg-secondary text-foreground text-base rounded-sm overflow-clip",
        classNames.root,
      )}
    >
      <div className="grow custom-scrollbar border-r border-black/40 cursor-default">
        {lvOptions.map((lvOption, index) => (
          <Button
            variant={lvOption === selectedLv ? "secondary" : "ghost"}
            aria-label={`Level ${lvOption}`}
            key={index}
            className={clsx(
              "min-h-7 pr-2 flex items-center justify-end",
              lvOption === selectedLv ? "" : "",
            )}
            onClick={(e) => {
              e.stopPropagation();
              handleSelectLv(lvOption);
            }}
          >
            <span>{lvOption}</span>
          </Button>
        ))}
      </div>

      <div className={cn("shrink-0 custom-scrollbar cursor-default", classNames.capColumn)}>
        {lvCapOptions.map((lvCapOption, index) => {
          const selected = lvCapOption === levelCap;

          return (
            <Button
              variant={selected ? "secondary" : "ghost"}
              aria-label={`Level cap ${lvCapOption}`}
              key={index}
              className={clsx(
                "min-h-7 pr-2 flex items-center justify-end",
                selected ? "" : "",
              )}
              onClick={() => {
                if (!selected) {
                  onSelectLevelCap?.(lvCapOption);
                }
              }}
            >
              <span>{lvCapOption}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
