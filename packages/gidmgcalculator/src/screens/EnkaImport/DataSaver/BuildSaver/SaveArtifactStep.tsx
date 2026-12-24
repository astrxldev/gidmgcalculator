import { RefCallback, useState } from "react";
import { RadioList, notification } from "@/components/domain";

import type { Artifact } from "@/models";
import type { RawArtifact } from "@/types";
import type { ArtifactSaveOutput, ArtifactSavingStep } from "./types";

import { useStoreCheck } from "@/hooks/useStoreCheck";
import { genCaseConfigs } from "../config";
import { isExactArtifact, isSameArtifact } from "../logic";

import { CaseNewArtifact } from "../components/CaseNewArtifact";
import { CaseSameArtifacts } from "../components/CaseSameArtifact";
import { SavingCase } from "../components/SavingCase";
import { EquipmentStep } from "./EquipmentStep";
import { ArtifactSummary } from "../components/ArtifactSummary";

export type SaveArtifactStepProps = {
  className?: string;
  step: ArtifactSavingStep;
  savePendingCount?: number;
  ctaRef?: RefCallback<HTMLButtonElement>;
  onAction: (output: ArtifactSaveOutput) => void;
};

export function SaveArtifactStep({
  className,
  step,
  savePendingCount = 0,
  ctaRef,
  onAction,
}: SaveArtifactStepProps) {
  const { data: artifact, currentArtifact, sameArtifacts } = step;
  const { isAbleToAddArtifact } = useStoreCheck();
  const [selectedArtifact, setSelectedArtifact] = useState<RawArtifact>();
  const [shouldUpdate, setShouldUpdate] = useState(true);

  const handleSelectArtifact = (artifact: RawArtifact) => {
    setSelectedArtifact(artifact);
    setShouldUpdate(true);
  };

  const handleCreate = () => {
    const error = isAbleToAddArtifact(savePendingCount + 1);

    if (error) {
      notification.error({ content: error.message });
      return;
    }

    onAction?.({
      action: "CREATE",
      artifact: artifact.serialize(),
    });
  };

  const handleUpdate = () => {
    if (selectedArtifact) {
      onAction?.({
        action: "UPDATE",
        artifact: {
          ...(shouldUpdate ? artifact.serialize() : selectedArtifact),
          owner: selectedArtifact.owner,
          ID: selectedArtifact.ID,
        },
      });
    }
  };

  const handleSkip = () => {
    onAction?.({
      action: "NONE",
      artifact: (currentArtifact || artifact).serialize(),
    });
  };

  const hasNoMatches =
    (!currentArtifact || !isSameArtifact(currentArtifact, artifact)) && !sameArtifacts.length;

  const caseConfigs = genCaseConfigs("Artifact", {
    hasNoSameEntities: hasNoMatches,
    withoutOwner: false,
  });

  return (
    <EquipmentStep
      className={className}
      item="artifact"
      ctaRef={hasNoMatches ? ctaRef : undefined}
      currentSelected={!!currentArtifact && currentArtifact.ID === selectedArtifact?.ID}
      showUpdate={!!selectedArtifact && !isExactArtifact(selectedArtifact, artifact)}
      shouldUpdate={shouldUpdate}
      onToggleUpdate={() => setShouldUpdate(!shouldUpdate)}
      onCreate={handleCreate}
      onUpdate={selectedArtifact ? handleUpdate : undefined}
      onSkip={handleSkip}
    >
      <CaseNewArtifact {...caseConfigs.toSaveCase} artifact={artifact} />

      <RadioList
        label="Saved artifacts"
        options={currentArtifact ? [currentArtifact, ...sameArtifacts] : sameArtifacts}
        selected={selectedArtifact}
        onSelect={handleSelectArtifact}
      >
        {currentArtifact && (
          <CaseCurrentArtifact
            currentArtifact={currentArtifact}
            isOldVersion={
              isSameArtifact(currentArtifact, artifact) &&
              !isExactArtifact(currentArtifact, artifact)
            }
          />
        )}

        {sameArtifacts.length > 0 && (
          <CaseSameArtifacts
            {...caseConfigs.sameCase}
            data={artifact.data}
            withDivider
            sameArtifacts={sameArtifacts}
          />
        )}
      </RadioList>
    </EquipmentStep>
  );
}

type CaseCurrentArtifactProps = {
  currentArtifact: Artifact;
  isOldVersion: boolean;
};

function CaseCurrentArtifact({ currentArtifact, isOldVersion }: CaseCurrentArtifactProps) {
  return (
    <SavingCase
      message={`${currentArtifact.owner} is currently equipped with this Artifact.`}
      hint={isOldVersion && "Select it to update."}
      withDivider
    >
      <ArtifactSummary
        variant="primary"
        label={`Current: ${currentArtifact.data.name}`}
        artifact={currentArtifact}
        selectable={isOldVersion}
        optionLabel="Currently equipped artifact"
      />
    </SavingCase>
  );
}
