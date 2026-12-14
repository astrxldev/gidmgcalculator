import { Button as UiButton } from "@/components/ui/button";
import { ListTreeIcon } from "lucide-react";

import { updateUI, useUIStore } from "@Store/ui";

export function TrackerButton() {
  const trackerState = useUIStore((state) => state.trackerState);

  if (trackerState !== "close") {
    const onClick = () => {
      updateUI({ trackerState: "open" });
    };

    return (
      <UiButton
        variant="ghost"
        className="w-8 h-8 flex-center"
        onClick={onClick}
      >
        <ListTreeIcon className="text-xl" />
      </UiButton>
    );
  }

  return null;
}
