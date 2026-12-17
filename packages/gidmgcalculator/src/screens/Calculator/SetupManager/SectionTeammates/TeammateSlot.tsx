import { Button as UiButton } from "@/components/ui/button";
import { RefreshCwIcon, UserRoundXIcon } from "lucide-react";
import { clsx } from "@/components/domain";

import type { Teammate } from "@/models";

import { TOUR_STEP_ID } from "@/constants";
import { CharacterPortrait } from "@/components/CharacterPortrait";

type TeammateSlotProps = {
  active: boolean;
  teammate: Teammate;
  onSelect: () => void;
  onRemove: () => void;
  onRequestChange: () => void;
};

export function TeammateSlot({
  active,
  teammate,
  onSelect,
  onRemove,
  onRequestChange,
}: TeammateSlotProps) {
  const { data } = teammate;
  const buttonClass = clsx("size-8 p-0", active ? "flex-center" : "hidden");

  return (
    <div className="h-21 flex flex-col items-center">
      <div
        className={clsx(
          "flex items-end text-xl shrink-0 overflow-hidden transition-all",
          active ? "h-11" : "h-3",
        )}
      >
        <UiButton variant="ghost" className={buttonClass} onClick={onRemove}>
          <UserRoundXIcon />
        </UiButton>

        <UiButton variant="ghost" className={buttonClass} onClick={onRequestChange}>
          <RefreshCwIcon />
        </UiButton>
      </div>

      <CharacterPortrait
        className="relative z-10 size-16 rounded-full [&>[data-slot=avatar]]:size-full"
        id={TOUR_STEP_ID.teammateSlot(data.code)}
        info={data}
        withColorBg
        recruitable
        aria-expanded={active}
        onClick={onSelect}
      />
    </div>
  );
}
