import { rarityBackground } from "@/lib/rarity";
import { Button as UiButton } from "@/components/ui/button";
import { CloseButton, clsx, cn, VersatileSelect } from "@/components/domain";

import type { Teammate } from "@/models";
import { genSequentialOptions } from "@/utils/ui.utils";

import { GenshinImage } from "./GenshinImage";

type TeammateItemsProps = {
  className?: string;
  mutable?: boolean;
  teammate: Teammate;
  onClickWeapon?: () => void;
  onChangeWeaponRefinement?: (newRefinement: number) => void;
  onClickArtifact?: () => void;
  onClickRemoveArtifact?: () => void;
};

export function TeammateItems({
  className,
  mutable,
  teammate,
  onClickWeapon,
  onChangeWeaponRefinement,
  onClickArtifact,
  onClickRemoveArtifact,
}: TeammateItemsProps) {
  const { weapon } = teammate;
  const weaponData = weapon.data;
  const { name: artifactSetName, flower, variants } = teammate.artifact?.data || {};
  const { icon: artifactSetIcon } = flower || {};

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex gap-2">
        <UiButton
          variant="ghost"
          className={cn("size-14 shrink-0 rounded p-0", rarityBackground(weaponData.rarity))}
          disabled={!mutable}
          onClick={onClickWeapon}
        >
          <GenshinImage src={weaponData.icon} alt="weapon" fallbackCls="p-2" />
        </UiButton>

        <div className="overflow-hidden">
          <p className={`text-rarity-${weaponData.rarity} text-base font-semibold truncate`}>
            {weaponData.name}
          </p>
          {mutable ? (
            weaponData.rarity >= 3 && (
              <div className="flex items-center">
                <span>Refinement</span>
                <VersatileSelect
                  title="Select Refinement"
                  transparent
                  align="right"
                  className={`ml-2 w-10 text-rarity-${weaponData.rarity}`}
                  options={genSequentialOptions(5)}
                  value={weapon.refi}
                  onChange={(value) => onChangeWeaponRefinement?.(+value)}
                />
              </div>
            )
          ) : (
            <p>
              Refinement{" "}
              <span className={`ml-1 text-rarity-${weaponData.rarity} font-semibold`}>
                {weapon.refi}
              </span>
            </p>
          )}
        </div>
      </div>

      <div className="flex items-start gap-2">
        <UiButton
          variant="ghost"
          className={cn("size-14 shrink-0 rounded p-0", rarityBackground(variants?.at(-1)) ?? "bg-secondary")}
          disabled={!mutable}
          onClick={onClickArtifact}
        >
          <GenshinImage
            className={clsx("size-full rounded", !artifactSetIcon && "p-1")}
            src={artifactSetIcon || "https://api.lunaris.moe/data/assets/icons/Icon_Flower_of_Life.webp"}
            alt="artifact"
            fallbackCls="p-2"
            imgType="unknown"
          />
        </UiButton>

        <p
          className={clsx(
            "mt-1 grow font-semibold text-base truncate",
            artifactSetName ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {artifactSetName || "No artifact buff / debuff"}
        </p>

        {artifactSetName && mutable && <CloseButton boneOnly onClick={onClickRemoveArtifact} />}
      </div>
    </div>
  );
}
