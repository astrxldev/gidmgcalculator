import { useState } from "react";
import { PencilIcon, SaveIcon } from "lucide-react";
import { RadioList, notification, OverflowWatcher } from "@/components/domain";

import type { Weapon } from "@/models";
import type { RawWeapon } from "@/types";

import { useStoreCheck } from "@/hooks/useStoreCheck";
import { useDispatch } from "@Store/hooks";
import { addDbWeapon, updateDbWeapon } from "@Store/userdbSlice";
import { genCaseConfigs } from "../config";
import { isExactWeapon } from "../logic";

import { CaseNewWeapon } from "../components/CaseNewWeapon";
import { CaseSameWeapons } from "../components/CaseSameWeapons";
import { SaverLayout } from "../components/SaverLayout";
import { SavingStepLayout } from "../components/SavingStepLayout";

type WeaponSaverProps = {
  weapon: Weapon;
  sameWeapons: RawWeapon[];
  onComplete?: () => void;
};

export function WeaponSaver({ weapon, sameWeapons, onComplete }: WeaponSaverProps) {
  const dispatch = useDispatch();
  const { isAbleToAddWeapon } = useStoreCheck();
  const [selectedWeapon, setSelectedWeapon] = useState<RawWeapon>();

  const handleSave = () => {
    const error = isAbleToAddWeapon(1);

    if (error) {
      notification.error({ content: error.message });
      return;
    }

    const { owner, ...weaponToSave } = weapon.serialize();

    dispatch(
      addDbWeapon({
        ...weaponToSave,
        ID: Date.now(),
      }),
    );

    notification.success({
      content: "Weapon saved successfully!",
    });
    onComplete?.();
  };

  const handleUpdate = () => {
    if (!selectedWeapon) {
      return;
    }

    dispatch(
      updateDbWeapon({
        ID: selectedWeapon?.ID,
        level: weapon.level,
        refi: weapon.refi,
      }),
    );

    notification.success({
      content: "Weapon updated successfully!",
    });
    onComplete?.();
  };

  const selectedIsSame = selectedWeapon && isExactWeapon(selectedWeapon, weapon);
  const hasNoSameWeapons = !sameWeapons.length;

  const caseConfigs = genCaseConfigs("Weapon", {
    hasNoSameEntities: hasNoSameWeapons,
    withoutOwner: false,
  });

  return (
    <SaverLayout type="WEAPON">
      <SavingStepLayout
        className="grow"
        actions={[
          {
            children: "Cancel",
            className: "mr-auto",
            onClick: onComplete,
          },
          {
            children: "Update",
            icon: <PencilIcon />,
            hidden: hasNoSameWeapons,
            disabled: !selectedWeapon || selectedIsSame,
            onClick: handleUpdate,
          },
          {
            children: "Add new",
            icon: <SaveIcon />,
            autoFocus: hasNoSameWeapons,
            onClick: handleSave,
          },
        ]}
      >
        <div className="h-full flex flex-col justify-between">
          <OverflowWatcher className="grow custom-scrollbar" overflowedCls="pr-2">
            <CaseNewWeapon {...caseConfigs.toSaveCase} weapon={weapon} />

            <RadioList
              label="Saved weapons"
              options={sameWeapons}
              selected={selectedWeapon}
              onSelect={setSelectedWeapon}
            >
              {sameWeapons.length > 0 && (
                <CaseSameWeapons
                  {...caseConfigs.sameCase}
                  withDivider
                  sameWeapons={sameWeapons}
                />
              )}
            </RadioList>
          </OverflowWatcher>

          {selectedIsSame && (
            <div className="mt-4 text-sm">
              The selected weapon is already the same as the weapon to save.
            </div>
          )}
        </div>
      </SavingStepLayout>
    </SaverLayout>
  );
}
