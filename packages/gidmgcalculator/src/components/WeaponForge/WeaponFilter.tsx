import type { ClassValue } from "@/components/domain";
import type { WeaponType } from "@/types";
import { TypeRarityFilter } from "../TypeRarityFilter";

export type WeaponFilterState = {
  types: WeaponType[];
  rarities: number[];
};

export type WeaponFilterProps = {
  className?: ClassValue;
  initialFilter?: WeaponFilterState;
  withTypeSelect?: boolean;
  disabledCancel?: boolean;
  onCancel: () => void;
  onConfirm: (filter: WeaponFilterState) => void;
};

export function WeaponFilter({
  className,
  initialFilter,
  withTypeSelect = true,
  disabledCancel,
  onCancel,
  onConfirm,
}: WeaponFilterProps) {
  return (
    <TypeRarityFilter
      className={["p-4", className]}
      typeTitle={withTypeSelect ? "Filter by Type" : undefined}
      initialTypes={initialFilter?.types}
      initialRarities={initialFilter?.rarities}
      rarityOptions={[5, 4, 3, 2, 1]}
      disabledCancel={disabledCancel}
      onCancel={onCancel}
      onConfirm={(types, rarities) => onConfirm({ types, rarities })}
    />
  );
}
