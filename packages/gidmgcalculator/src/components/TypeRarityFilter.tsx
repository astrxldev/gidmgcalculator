import { RaritySelect, useValues } from "@/components/domain";
import { Separator } from "@/components/ui/separator";
import type { WeaponType } from "@/types";
import { FilterTemplate } from "./FilterTemplate";
import { WeaponTypeSelect } from "./WeaponTypeSelect";

type TypeRarityFilterProps = {
  children?: React.ReactNode;
  typeTitle?: string;
  weaponTypes: WeaponType[];
  rarities: number[];
  rarityOptions: number[];
  onChange: (types: WeaponType[], rarities: number[]) => void;
};

export function TypeRarityFilter({
  children,
  typeTitle,
  weaponTypes,
  rarities,
  rarityOptions,
  onChange,
}: TypeRarityFilterProps) {
  const types = useValues({
    initial: weaponTypes,
    multiple: true,
    onChange: (next) => onChange(next, rarities),
  });
  const rarity = useValues({
    initial: rarities,
    multiple: true,
    onChange: (next) => onChange(weaponTypes, next),
  });

  return (
    <div className="space-y-3">
      {children}
      {typeTitle && (
        <>
          <FilterTemplate
            title={typeTitle}
            clearAllDisabled={!weaponTypes.length}
            onClearAll={() => types.update([])}
          >
            <WeaponTypeSelect size="large" values={weaponTypes} onSelect={types.toggle} />
          </FilterTemplate>
          <Separator />
        </>
      )}
      <FilterTemplate
        title="Rarity"
        clearAllDisabled={!rarities.length}
        onClearAll={() => rarity.update([])}
      >
        <RaritySelect
          className="grid grid-cols-2 gap-2"
          options={rarityOptions}
          values={rarities}
          onSelect={rarity.toggle}
        />
      </FilterTemplate>
    </div>
  );
}
