import type { WeaponType } from "@/types";
import { TypeRarityFilter } from "../TypeRarityFilter";

export type WeaponFilterState = {
  types: WeaponType[];
  rarities: number[];
};

export type WeaponFilterProps = {
  filter: WeaponFilterState;
  withTypeSelect?: boolean;
  onChange: (filter: WeaponFilterState) => void;
};

export function WeaponFilter({ filter, withTypeSelect = true, onChange }: WeaponFilterProps) {
  return (
    <TypeRarityFilter
      typeTitle={withTypeSelect ? "Weapon type" : undefined}
      weaponTypes={filter.types}
      rarities={filter.rarities}
      rarityOptions={[5, 4, 3, 2, 1]}
      onChange={(types, rarities) => onChange({ types, rarities })}
    />
  );
}
