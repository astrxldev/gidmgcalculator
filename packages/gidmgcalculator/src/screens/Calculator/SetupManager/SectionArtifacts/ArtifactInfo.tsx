import { useState } from "react";
import { RefreshCwIcon, SaveIcon, ToolboxIcon } from "lucide-react";
import { PouchSvg, TrashCanSvg, VersatileSelect } from "@/components/domain";

import { useTranslation } from "@/hooks";
import { Artifact } from "@/models";
import { suffixOf } from "@/utils/ui.utils";
import { updateSetup } from "@Store/calculator/actions";

// Component
import { ArtifactLevelSelect, ArtifactSubstatsControl } from "@/components/ArtifactCard";
import { CalcSetupActions } from "@/logic/calculator";
import { SectionAction } from "../components/Section";
import { SaveConfirmModal } from "./SaveConfirmModal";

export type ArtifactSourceType = "LOADOUT" | "INVENTORY" | "FORGE";

type ArtifactInfoProps = {
  artifact: Artifact;
  onRemove?: () => void;
  onRequestChange: (source: ArtifactSourceType) => void;
};

export function ArtifactInfo({ artifact, onRemove, onRequestChange }: ArtifactInfoProps) {
  const { t } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);

  const { rarity = 5, mainStatType } = artifact;

  const mainStatOptions = Artifact.allMainStatTypesOf(artifact.type).map((type) => ({
    label: t(type),
    value: type,
  }));

  const closeModal = () => {
    setIsSaving(false);
  };

  const updateArtifactPiece: CalcSetupActions["updateArtifactPiece"] = (type, newState) => {
    updateSetup((setup) => {
      setup.updateArtifactPiece(type, newState);
    });
  };

  const updateArtifactPieceSubStat: CalcSetupActions["updateArtifactPieceSubStat"] = (
    type,
    index,
    data,
  ) => {
    updateSetup((setup) => {
      setup.updateArtifactPieceSubStat(type, index, data);
    });
  };

  const handleRemove = () => {
    updateSetup((setup) => {
      setup.removeArtifactPiece(artifact.type);
    });

    onRemove?.();
  };

  return (
    <div className="pt-4 px-2 flex flex-col gap-2" onDoubleClick={() => console.info(artifact)}>
      <div className="pl-1 flex items-start gap-4">
        <ArtifactLevelSelect
          mutable
          rarity={rarity}
          level={artifact.level}
          maxLevel={rarity === 5 ? 20 : 16}
          onChangeLevel={(level) => updateArtifactPiece(artifact.type, { level })}
        />

        <div className="w-full flex flex-col">
          {artifact.type === "flower" || artifact.type === "plume" ? (
            <p className="pl-6 py-1 text-lg">{t(mainStatType)}</p>
          ) : (
            <VersatileSelect
              title="Select Main-stat"
              className="h-9"
              transparent
              arrowAt="start"
              options={mainStatOptions}
              value={mainStatType}
              onChange={(mainStatType) => updateArtifactPiece(artifact.type, { mainStatType })}
            />
          )}
          <p className={`pl-6 text-xl leading-7 text-rarity-${rarity} font-bold`}>
            {artifact.mainStatValue}
            {suffixOf(mainStatType)}
          </p>
        </div>
      </div>

      <ArtifactSubstatsControl
        key={artifact.ID}
        mutable
        rarity={rarity}
        mainStatType={mainStatType}
        subStats={artifact.subStats}
        onChangeSubStat={(index, changeInfo) => {
          updateArtifactPieceSubStat(artifact.type, index, changeInfo);
        }}
      />

      <div className="pt-2 pb-1 flex justify-between items-center gap-1">
        <SectionAction label="Remove artifact" icon={<TrashCanSvg />} onClick={handleRemove} />
        <SectionAction
          label="Save artifact"
          icon={<SaveIcon className="text-lg" />}
          onClick={() => setIsSaving(true)}
        />
        <SectionAction
          label="Open artifact loadouts"
          icon={<ToolboxIcon className="text-lg" />}
          onClick={() => onRequestChange("LOADOUT")}
        />
        <SectionAction
          label="Open artifact inventory"
          icon={<PouchSvg className="text-xl" />}
          onClick={() => onRequestChange("INVENTORY")}
        />
        <SectionAction
          label="Switch artifact"
          icon={<RefreshCwIcon className="text-lg" />}
          onClick={() => onRequestChange("FORGE")}
        />
      </div>

      <SaveConfirmModal active={isSaving} artifact={artifact} onClose={closeModal} />
    </div>
  );
}
