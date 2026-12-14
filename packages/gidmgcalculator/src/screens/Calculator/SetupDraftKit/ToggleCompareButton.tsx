import { ScaleIcon } from "lucide-react";
import { Button, ButtonProps } from "@/components/domain";

import { useSetupDraftKit } from "./context";

export function ToggleCompareButton({
  setupId,
  onClick,
  ...props
}: ButtonProps & { setupId: number }) {
  const { setups, dispatch } = useSetupDraftKit();

  const isCompared = setups.some(
    (comparedSetup) => comparedSetup.ID === setupId && comparedSetup.isCompared,
  );

  const handleClick: ButtonProps["onClick"] = (e) => {
    dispatch({ type: "TOGGLE_COMPARE", setupId });
    onClick?.(e);
  };

  return (
    <Button
      data-active={isCompared}
      icon={<ScaleIcon />}
      onClick={handleClick}
      {...props}
    />
  );
}
