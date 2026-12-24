import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";
import { ButtonGroup, type ClassValue, clsx, RaritySelect, useValues } from "@/components/domain";

import type { WeaponType } from "@/types";
import { FilterTemplate } from "@/components/FilterTemplate";
import { WeaponTypeSelect } from "./WeaponTypeSelect";

type TypeRarityFilterProps = {
  className?: ClassValue;
  children?: React.ReactNode;
  typeTitle?: string;
  initialTypes?: WeaponType[];
  initialRarities?: number[];
  rarityOptions: number[];
  disabledCancel?: boolean;
  onCancel: () => void;
  onConfirm: (types: WeaponType[], rarities: number[]) => void;
};

export function TypeRarityFilter({
  className,
  children,
  typeTitle,
  initialTypes,
  initialRarities,
  rarityOptions,
  disabledCancel,
  onCancel,
  onConfirm,
}: TypeRarityFilterProps) {
  // Wait for the drawer to open before focusing the confirm button.
  const [showActions, setShowActions] = useState(false);
  const types = useValues({ initial: initialTypes, multiple: true });
  const rarity = useValues({ initial: initialRarities, multiple: true });

  useEffect(() => {
    const timer = setTimeout(() => setShowActions(true), 250);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={clsx("bg-card flex flex-col", className)}>
      <div className="min-h-0 grow flex flex-col gap-4 hide-scrollbar">
        {children}
        {typeTitle ? (
          <>
            <FilterTemplate
              title={typeTitle}
              clearAllDisabled={!types.values.length}
              onClearAll={() => types.update([])}
            >
              <WeaponTypeSelect className="px-1" values={types.values} onSelect={types.toggle} />
            </FilterTemplate>

            <Separator />
          </>
        ) : null}

        <FilterTemplate
          title="Filter by Rarity"
          clearAllDisabled={!rarity.values.length}
          onClearAll={() => rarity.update([])}
        >
          <RaritySelect
            style={{ maxWidth: "14rem" }}
            options={rarityOptions}
            values={rarity.values}
            onSelect={rarity.toggle}
          />
        </FilterTemplate>
      </div>

      {showActions && (
        <ButtonGroup.Confirm
          className="mt-4"
          justify="end"
          focusConfirm
          cancelButtonProps={{
            disabled: disabledCancel,
          }}
          onCancel={onCancel}
          onConfirm={() => onConfirm(types.values, rarity.values)}
        />
      )}
    </div>
  );
}
