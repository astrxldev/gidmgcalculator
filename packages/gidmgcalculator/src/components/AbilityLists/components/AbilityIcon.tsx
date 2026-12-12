import { Button as UiButton } from "@/components/ui/button";
import { clsx, type ClassValue } from "@/components/domain";

import type { ElementType } from "@/types";
import { GenshinImage } from "@/components/GenshinImage";

import styles from "../styles.module.scss";

export const ABILITY_ICON_SIZE = "3.25rem";

type AbilityImgProps = {
  className?: ClassValue;
  img?: string;
  vision: ElementType;
  active?: boolean;
  onClick?: () => void;
};

export function AbilityIcon({ className, img, vision, active = true, onClick }: AbilityImgProps) {
  return (
    <UiButton
      variant="ghost"
      className={clsx(
        "transition-opacity duration-150 ease-in-out",
        !active && "",
        className,
      )}
      onClick={onClick}
    >
      <GenshinImage
        src={img}
        width={ABILITY_ICON_SIZE}
        height={ABILITY_ICON_SIZE}
        fallbackCls={`p-3 rounded-full bg-${vision} ${styles[vision]}`}
      />
    </UiButton>
  );
}
