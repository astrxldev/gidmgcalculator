import { Separator } from "@/components/ui/separator";
import { useValues, type ClassValue } from "@/components/domain";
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
  className?: ClassValue;
  initialFilter?: CharacterFilterState;
  onConfirm: (filter: CharacterFilterState) => void;
  onCancel: () => void;
};

export function CharacterFilter({
  className,
  initialFilter,
  onCancel,
  onConfirm,
}: CharacterFilterProps) {
  const elements = useValues({ initial: initialFilter?.elementTypes, multiple: true });

  return (
    <TypeRarityFilter
      className={["px-3 py-4", className]}
      typeTitle="Filter by Weapon"
      initialTypes={initialFilter?.weaponTypes}
      initialRarities={initialFilter?.rarities}
      rarityOptions={[5, 4]}
      onCancel={onCancel}
      onConfirm={(weaponTypes, rarities) =>
        onConfirm({ weaponTypes, rarities, elementTypes: elements.values })
      }
    >
      <FilterTemplate
        title="Filter by Element"
        clearAllDisabled={!elements.values.length}
        onClearAll={() => elements.update([])}
      >
        <div className="hide-scrollbar">
          <ElementSelect values={elements.values} onSelect={elements.toggle} />
        </div>
      </FilterTemplate>
      <Separator />
    </TypeRarityFilter>
  );
}
