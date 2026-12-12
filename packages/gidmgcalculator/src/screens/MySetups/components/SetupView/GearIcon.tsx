import { rarityBackground } from "@/lib/rarity";
import { Button as UiButton } from "@/components/ui/button";
import { clsx } from "@/components/domain";

import { GenshinImage } from "@/components/GenshinImage";

type GearIconProps = {
  item: { beta?: boolean; icon?: string; rarity?: number };
  disabled?: boolean;
  onClick?: () => void;
};

export function GearIcon({ item, disabled, onClick }: GearIconProps) {
  return (
    <UiButton
      variant="ghost"
      className={clsx(
        "size-16 p-1 rounded flex", rarityBackground(item.rarity),
        onClick && !disabled ? "" : "cursor-default",
      )}
      disabled={disabled}
      onClick={onClick}
    >
      <GenshinImage className="size-full" src={item.icon} fallbackCls="p-3" />
    </UiButton>
  );
}
