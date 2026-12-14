import { CopyIcon } from "lucide-react";
import { Button, ButtonProps } from "@/components/domain";

import { useSetupDraftKit } from "./context";

export function DuplicateButton({ setupId, onClick, ...props }: ButtonProps & { setupId: number }) {
  const { canAddMoreSetup, dispatch } = useSetupDraftKit();

  const handleClick: ButtonProps["onClick"] = (e) => {
    dispatch({ type: "DUPLICATE", setupId });
    onClick?.(e);
  };

  return <Button icon={<CopyIcon />} disabled={!canAddMoreSetup} onClick={handleClick} {...props} />;
}
