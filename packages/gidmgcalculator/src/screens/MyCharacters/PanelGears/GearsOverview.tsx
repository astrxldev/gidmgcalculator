import { InfoIcon } from "lucide-react";
import { Button, CloseButton, clsx } from "@/components/domain";

import type { EquipmentDisplayProps, EquipmentType } from "@/components/EquipmentDisplay";
import type { ArtifactGearSet, ArtifactType } from "@/types";
import type { GearsDetailType } from "./types";

import { ARTIFACT_TYPES } from "@/constants/global";
import { useActiveChar } from "../ActiveCharProvider";

import { EquipmentDisplay } from "@/components/EquipmentDisplay";

const bonusStyles = (active: boolean) => {
  return ["p-2 flex justify-between items-center rounded-lg group", active && "bg-popover"];
};

export type GearsOverviewProps = {
  className?: string;
  style?: React.CSSProperties;
  detailType: GearsDetailType;
  onClickDetail: (newDetailsType: GearsDetailType) => void;
  onFillAtfSlot: EquipmentDisplayProps["onFillAtfSlot"];
};

export function GearsOverview({
  className,
  style,
  detailType,
  onClickDetail,
  onFillAtfSlot,
}: GearsOverviewProps) {
  const { weapon, atfGear } = useActiveChar();
  const atfGearSets = atfGear.sets;

  const renderSet = (set?: ArtifactGearSet) => {
    return (
      set && (
        <p className="text-bonus font-medium">
          {set.data.name} ({set.pieceCount})
        </p>
      )
    );
  };

  const isEquipmentType = (type: GearsDetailType): type is EquipmentType => {
    return type === "weapon" || ARTIFACT_TYPES.includes(type as ArtifactType);
  };

  return (
    <div className={className} style={style}>
      <EquipmentDisplay
        fillable
        showOwner={false}
        selectedType={isEquipmentType(detailType) ? detailType : undefined}
        weapon={weapon}
        atfGear={atfGear}
        onClickItem={onClickDetail}
        onFillAtfSlot={onFillAtfSlot}
      />

      <div
        className={clsx("mt-3", bonusStyles(detailType === "setBonus"))}
        onClick={() => {
          if (atfGearSets.length) onClickDetail("setBonus");
        }}
      >
        <div>
          <p className="text-lg text-foreground font-semibold">Set bonus</p>
          <div className="mt-1 pl-2">
            {atfGearSets.length ? (
              <>
                {renderSet(atfGearSets[0])}
                {renderSet(atfGearSets[1])}
              </>
            ) : (
              <p className="text-muted-foreground font-semibold">No Set bonus</p>
            )}
          </div>
        </div>

        {atfGearSets.length !== 0 ? (
          detailType === "setBonus" ? (
            <CloseButton className="ml-auto" size="small" />
          ) : (
            <Button
              className="ml-auto"
              size="small"
              icon={<InfoIcon />}
            />
          )
        ) : null}
      </div>

      <div
        className={clsx("mt-2", bonusStyles(detailType === "statsBonus"))}
        onClick={() => onClickDetail("statsBonus")}
      >
        <p className="text-lg text-foreground font-semibold">Artifact details</p>

        {detailType === "statsBonus" ? (
          <CloseButton className="ml-auto" size="small" />
        ) : (
          <Button
            className="ml-auto"
            size="small"
            icon={<InfoIcon />}
          />
        )}
      </div>
    </div>
  );
}
