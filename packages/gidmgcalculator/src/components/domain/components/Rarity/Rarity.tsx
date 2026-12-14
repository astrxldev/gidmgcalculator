import type { ClassValue } from "clsx";
import { cn } from "@/components/domain/utils";
import { StarSvg } from "../svg-icons";
import { Button } from "../Button";

type Size = "small" | "medium";

const classBySize: Record<Size, string> = {
  small: "size-4",
  medium: "size-5",
};

export type RarityProps = {
  className?: ClassValue;
  value: number;
  mutable?: {
    max: number;
    min?: number;
  };
  /** Default 'medium' if mutable, to 'small' otherwise */
  size?: Size;
  onChange?: (rarity: number) => void;
};

export const Rarity = ({
  className,
  mutable,
  size = mutable ? "medium" : "small",
  value,
  onChange,
}: RarityProps) => {
  const cls = cn(`flex items-center text-rarity-${value}`, className);

  if (mutable) {
    return (
      <div className={cls}>
        {Array.from({ length: mutable.max }, (_, i) => {
          const rarity = i + 1;
          const inactive = rarity > value;

          return (
            <Button
              key={i}
              aria-label={rarity + (rarity === 1 ? " star" : " stars")}
              aria-pressed={rarity === value}
              variant="custom"
              withShadow={false}
              icon={<StarSvg className={cn(classBySize[size], !inactive && "fill-current")} />}
              size={size}
              disabled={!!mutable.min && rarity < mutable.min}
              onClick={() => {
                if (rarity !== value) onChange?.(rarity);
              }}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className={cls}>
      {Array.from({ length: value }, (_, i) => (
        <StarSvg key={i} className={cn(classBySize[size], "fill-current")} />
      ))}
    </div>
  );
};
