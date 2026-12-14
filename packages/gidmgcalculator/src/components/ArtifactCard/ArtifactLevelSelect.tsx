import { ChevronsUpIcon } from "lucide-react";
import { cn, VersatileSelect } from "@/components/domain";

type ArtifactLevelSelectProps = {
  className?: string;
  mutable?: boolean;
  rarity: number;
  level: number;
  maxLevel?: number;
  onChangeLevel?: (newLevel: number) => void;
};

export function ArtifactLevelSelect({
  className,
  mutable,
  rarity,
  level,
  maxLevel = 0,
  onChangeLevel,
}: ArtifactLevelSelectProps) {
  if (!mutable) {
    return (
      <p
        className={cn(
          `px-2 pt-2 pb-1.5 text-lg text-rarity-${rarity} leading-none font-bold rounded bg-secondary`,
          className,
        )}
      >
        +{level}
      </p>
    );
  }

  const options = Array.from({ length: maxLevel / 4 + 1 }, (_, i) => {
    const lv = i * 4;
    return {
      label: `+${lv}`,
      value: lv,
    };
  });

  return (
    <VersatileSelect
      title="Select Level"
      className={[` text-rarity-${rarity} `, className]}
      style={{ width: "4.125rem" }}
      size="medium"
      align="right"
      options={options}
      value={level}
      onChange={(newLv) => onChangeLevel?.(newLv)}
      action={{
        icon: <ChevronsUpIcon />,
        title: "Set maximum artifact level",
        disabled: level === maxLevel,
        onClick: () => onChangeLevel?.(maxLevel),
      }}
    />
  );
}
