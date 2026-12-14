import type { AppArtifact, RawArtifact } from "@/types";

import { createArtifact } from "@/logic/entity.logic";

import { ArtifactSummary } from "./ArtifactSummary";
import { SavingCase, SavingCaseProps } from "./SavingCase";

type CaseSameArtifactsProps = Pick<SavingCaseProps, "message" | "hint" | "withDivider"> & {
  sameArtifacts: RawArtifact[];
  data: AppArtifact;
};

export function CaseSameArtifacts({
  sameArtifacts,
  data,
  ...caseProps
}: CaseSameArtifactsProps) {
  return (
    <SavingCase {...caseProps}>
      <div className="flex flex-col gap-2">
        {sameArtifacts.map((item, index) => (
          <ArtifactSummary
            key={item.ID}
            label={
              <span>
                <span>Artifact {index + 1}</span>{" "}
                {item.owner && <span className="text-muted-foreground">({item.owner})</span>}
              </span>
            }
            artifact={createArtifact(item, data)}
            selectable
            optionLabel={`Artifact ${index + 1}`}
          />
        ))}
      </div>
    </SavingCase>
  );
}
