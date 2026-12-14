import { useState } from "react";
import { PencilIcon } from "lucide-react";
import { Button } from "@/components/domain";

import { ArtifactForge } from "@/components/ArtifactForge";
import { Artifact } from "@/models";
import { useDispatch } from "@Store/hooks";
import { updateDbArtifact } from "@Store/userdbSlice";

type ReforgeButtonProps = {
  artifact?: Artifact;
};

export function ReforgeButton({ artifact }: ReforgeButtonProps) {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  const maxRarity = artifact?.data?.variants.at(-1);

  const handleForgeArtifact = (artifact: Artifact) => {
    dispatch(
      updateDbArtifact({
        ...artifact,
        ID: artifact.ID,
      }),
    );
  };

  return (
    <>
      <Button
        className="shrink-0"
        title="Reforge"
        icon={<PencilIcon className="text-lg text-foreground opacity-80" />}
        boneOnly
        onClick={() => setOpen(true)}
      />

      <ArtifactForge
        active={open}
        workpiece={artifact}
        initialMaxRarity={maxRarity}
        hasConfigStep
        hasMultipleMode={false}
        onForgeArtifact={handleForgeArtifact}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
