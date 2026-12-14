import { Button as UiButton } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { rarityBackground } from "@/lib/rarity";
import { useState } from "react";
import { Badge, PouchSvg, VersatileSelect } from "@/components/domain";
import { SimpleTooltip } from "@/components/tooltip";

import type { CalcSetupActions } from "@/logic/calculator";

import { genSequentialOptions } from "@/utils/ui.utils";
import { useCalcStore } from "@Store/calculator";
import { updateSetup } from "@Store/calculator/actions";
import { selectActiveMain } from "@Store/calculator/selectors";

import { GenshinImage } from "@/components/GenshinImage";
import { WeaponLevelControl } from "@/components/LevelControl";
import { WeaponForge, type WeaponForgeProps } from "@/components/WeaponForge";
import { WeaponInventory } from "@/components/WeaponInventory";
import { Section } from "./components/Section";

type ModalType = "MAKE_NEW_WEAPON" | "SELECT_USER_WEAPON" | "";

export function SectionWeapon() {
  const weapon = useCalcStore((state) => selectActiveMain(state).weapon);
  const [modalType, setModalType] = useState<ModalType>("");

  const { beta, name = "", icon = "", rarity = 5 } = weapon.data;

  const closeModal = () => setModalType("");

  const handleForge: WeaponForgeProps["onForgeWeapon"] = (weapon) => {
    updateSetup((setup) => {
      setup.switchMainWeapon(weapon);
    });
  };

  const handleUpdate: CalcSetupActions["updateMainWeapon"] = (data) => {
    updateSetup((setup) => {
      setup.updateMainWeapon(data);
    });
  };

  return (
    <Section className="relative flex items-start">
      <div className="relative size-20 shrink-0">
        <UiButton
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Configure weapon: ${name}`}
          className={cn("size-full", rarityBackground(rarity))}
          onClick={() => setModalType("MAKE_NEW_WEAPON")}
        >
          <GenshinImage
            src={icon}
            alt={name}
            imgType="weapon"
            loading="eager"
            width={80}
            height={80}
          />
        </UiButton>
        <Badge active={beta} className="pointer-events-none absolute -top-1 -left-1">
          BETA
        </Badge>
      </div>

      <div className="ml-2 min-w-0 flex-1 flex flex-col gap-1">
        <p className="truncate font-medium">{name}</p>

        <div className="pl-1 flex items-center flex-wrap">
          <p className="mr-1">Level</p>
          <WeaponLevelControl
            className={`text-rarity-${rarity} font-medium`}
            rarity={rarity}
            value={weapon.level}
            onChange={(level) => handleUpdate({ level })}
          />
        </div>

        {rarity >= 3 && (
          <div className="pl-1 flex items-center flex-wrap">
            <p className="mr-1">Refinement</p>
            <VersatileSelect
              title="Select Refinement"
              className={`w-10 text-rarity-${rarity} `}
              transparent
              align="right"
              disabled={name === ""}
              options={genSequentialOptions(5)}
              value={weapon.refi}
              onChange={(refi) => handleUpdate({ refi })}
            />
          </div>
        )}
        <div className="mt-auto flex justify-end">
          <SimpleTooltip text="Open weapon inventory">
            <UiButton
              type="button"
              aria-label="Open weapon inventory"
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => setModalType("SELECT_USER_WEAPON")}
            >
              <PouchSvg aria-hidden="true" />
            </UiButton>
          </SimpleTooltip>
        </div>
      </div>

      <WeaponForge
        active={modalType === "MAKE_NEW_WEAPON"}
        forcedType={weapon.type}
        onForgeWeapon={handleForge}
        onClose={closeModal}
      />

      <WeaponInventory
        active={modalType === "SELECT_USER_WEAPON"}
        weaponType={weapon.type}
        buttonText="Select"
        onClickButton={handleUpdate}
        onClose={closeModal}
      />
    </Section>
  );
}
