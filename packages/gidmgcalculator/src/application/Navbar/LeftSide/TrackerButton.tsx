import { Button as UiButton } from "@/components/ui/button";
import { BiDetail } from "react-icons/bi";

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
        <BiDetail className="text-xl" />
      </UiButton>
    );
  }

  return null;
}
