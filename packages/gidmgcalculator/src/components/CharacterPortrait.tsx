import type { AriaAttributes } from "react";
import type { ClassValue } from "clsx";
import { PlusIcon } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { avatarSource } from "@/lib/game-image";
import { getImgSrc } from "@/utils/getImgSrc";
import { characterRarityBackground } from "@/lib/rarity";
import { getAppCharacter } from "@/services/app-data";
import type { ElementType } from "@/types";
type Props = AriaAttributes & {
  id?: string;
  className?: ClassValue;
  imgCls?: ClassValue;
  info?: { name?: string; code?: number; icon: string; vision?: ElementType };
  size?: "small" | "medium" | "custom";
  withColorBg?: boolean;
  recruitable?: boolean;
  zoomable?: boolean;
  onClick?: () => void;
};
export function CharacterPortrait({
  className,
  imgCls,
  info,
  size,
  recruitable,
  zoomable,
  withColorBg,
  ...rest
}: Props) {
  const image = info ? (
    <Avatar size="lg" className={info.code === undefined ? undefined : characterRarityBackground(info.code, getAppCharacter(info.code)?.rarity)}>
      <AvatarImage src={avatarSource(getImgSrc(info.icon))} alt={info.name ?? ""} className={cn(imgCls)} />
      <AvatarFallback>{info.name?.slice(0, 2) ?? "?"}</AvatarFallback>
    </Avatar>
  ) : (
    <PlusIcon />
  );
  return recruitable ? (
    <Button
      variant={rest["aria-pressed"] ? "secondary" : "outline"}
      className={cn("h-auto p-0", className)}
      aria-label={info?.name ?? "Add character"}
      title={info?.name}
      {...rest}
    >
      {image}
    </Button>
  ) : (
    <span className={cn("inline-flex", className)} title={info?.name} {...rest}>
      {image}
    </span>
  );
}
