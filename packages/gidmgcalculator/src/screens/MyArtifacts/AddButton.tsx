import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { Button, message } from "@/components/domain";

import { MAX_USER_ARTIFACTS } from "@/constants";
import { Artifact } from "@/models";
import { useDispatch } from "@Store/hooks";
import { addDbArtifact } from "@Store/userdbSlice";

import { ArtifactForge } from "@/components/ArtifactForge";

type AddButtonProps = {
  currentArtifactsCount: number;
};

export function AddButton({ currentArtifactsCount }: AddButtonProps) {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  const isNewArtifactAddable = () => {
    if (currentArtifactsCount < MAX_USER_ARTIFACTS) {
      return true;
    }

    message.error("Number of stored artifacts has reached its limit.");

    return false;
  };

  const handleClickAdd = () => {
    if (isNewArtifactAddable()) {
      setOpen(true);
    }
  };

  const handleForgeArtifact = (artifact: Artifact) => {
    if (isNewArtifactAddable()) {
      dispatch(addDbArtifact(artifact));
    }
  };

  return (
    <>
      <Button icon={<PlusIcon />} onClick={handleClickAdd}>
        Add
      </Button>

      <ArtifactForge
        active={open}
        hasConfigStep
        hasMultipleMode
        onForgeArtifact={handleForgeArtifact}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
