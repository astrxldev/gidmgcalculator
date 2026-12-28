import { Separator } from "@/components/ui/separator";
import { useValues } from "@/components/domain";
import type { ElementType, WeaponType } from "@/types";

import { FilterTemplate } from "@/components/FilterTemplate";
import { TypeRarityFilter } from "../TypeRarityFilter";
import { ElementSelect } from "./ElementSelect";

export type CharacterFilterState = {
  weaponTypes: WeaponType[];
  elementTypes: ElementType[];
  rarities: number[];
};

type CharacterFilterProps = {
  filter: CharacterFilterState;
  onChange: (filter: CharacterFilterState) => void;
};

export function CharacterFilter({ filter, onChange }: CharacterFilterProps) {
  const elements = useValues({
    initial: filter.elementTypes,
    multiple: true,
    onChange: (elementTypes) => onChange({ ...filter, elementTypes }),
  });

  return (
    <TypeRarityFilter
      typeTitle="Weapon"
      weaponTypes={filter.weaponTypes}
      rarities={filter.rarities}
      rarityOptions={[5, 4]}
      onChange={(weaponTypes, rarities) => onChange({ ...filter, weaponTypes, rarities })}
    >
      <FilterTemplate
        title="Element"
        clearAllDisabled={!elements.values.length}
        onClearAll={() => elements.update([])}
      >
        <ElementSelect size="large" values={elements.values} onSelect={elements.toggle} />
      </FilterTemplate>
      <Separator />
    </TypeRarityFilter>
  );
}
