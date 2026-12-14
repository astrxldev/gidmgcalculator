import { Button as UiButton } from "@/components/ui/button";
import { SkullIcon } from "lucide-react";

import { updateUI, useUIStore } from "@Store/ui";

export function TargetButton() {
  const targetConfig = useUIStore((state) => state.targetConfig);

  if (targetConfig.overviewed) {
    return null;
  }

  const onClick = () => {
    updateUI({ targetConfig: { active: true, overviewed: false } });
  };

  return (
    <UiButton
      variant="ghost"
      className="w-8 h-8 flex-center"
      onClick={onClick}
    >
      <SkullIcon />
    </UiButton>
  );
}
