import { Button as UiButton } from "@/components/ui/button";
import { clsx, type ClassValue } from "@/components/domain";

import type { ElementType } from "@/types";
import { GenshinImage } from "@/components/GenshinImage";

import styles from "../styles.module.scss";

export const ABILITY_ICON_SIZE = "3.25rem";

type AbilityImgProps = {
  className?: ClassValue;
  img?: string;
  label?: string;
  vision: ElementType;
  active?: boolean;
  onClick?: () => void;
};

export function AbilityIcon({ className, img, label, vision, active = true, onClick }: AbilityImgProps) {
  const image = (
    <GenshinImage
      src={img}
      width={ABILITY_ICON_SIZE}
      height={ABILITY_ICON_SIZE}
      className={clsx("shrink-0 transition-opacity", !active && "opacity-50", className)}
      fallbackCls={clsx("rounded-full p-3", styles[vision])}
    />
  );
  if (!onClick) return image;
  return (
    <UiButton
      type="button"
      variant="ghost"
      size="icon"
      className="size-auto"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
    >
      {image}
    </UiButton>
  );
}
