import type { ClassValue } from "clsx";
import { cn } from "@/components/domain/utils";
import { Checkbox } from "./Checkbox";
import { Rarity } from "./Rarity";

export type RaritySelectProps = {
  className?: ClassValue;
  style?: React.CSSProperties;
  options?: number[];
  values?: number[];
  onSelect?: (value: number, currentSelected: boolean) => void;
};

export function RaritySelect(props: RaritySelectProps) {
  return (
    <div className={cn("flex flex-col gap-3", props.className)} style={props.style}>
      {props.options?.map((option) => {
        const selected = props.values?.includes(option) === true;

        return (
          <Checkbox
            key={option}
            className="min-h-10 cursor-pointer"
            checked={selected}
            onChange={() => props.onSelect?.(option, selected)}
          >
            <span className="sr-only">{option} {option === 1 ? "star" : "stars"}</span>
            <Rarity value={option} />
          </Checkbox>
        );
      })}
    </div>
  );
}
