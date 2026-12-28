import { characterRarityBackground, rarityBackground } from "@/lib/rarity";
import { memo } from "react";
import { Badge, clsx } from "@/components/domain";

import type { AppEntityOptionModel } from "./types";

import { ElementIcon } from "@/components/ElementIcon";
import { GenshinImage } from "@/components/GenshinImage";
import { splitLevel } from "@/utils/level.utils";

type AppEntityOptionProps = {
  className?: string;
  imgCls?: string;
  item: AppEntityOptionModel;
  selectedAmount?: number;
};

const AppEntityOptionCore = ({ className, imgCls, item, selectedAmount }: AppEntityOptionProps) => {
  const lightFooter = !!(item.vision || item.type);
  return (
    <div
      title={item.name}
      className={clsx(
        "relative min-w-0 cursor-pointer rounded-lg",
        lightFooter && "bg-[#ece5d8]",
        className,
      )}
    >
      <Badge
        active={item.beta}
        className={clsx(
          "absolute z-10",
          item.vision ? "right-1 top-1" : item.type ? "left-1 top-1" : "-top-1 -left-1",
        )}
      >
        BETA
      </Badge>

      <div
        className={clsx(
          "relative aspect-square overflow-hidden rounded-t-lg",
          lightFooter && "rounded-br-[24%]",
          item.vision
            ? characterRarityBackground(item.code, item.rarity)
            : rarityBackground(item.rarity),
        )}
      >
        <GenshinImage
          className={clsx("size-full", item.vision ? "object-cover" : "object-contain", imgCls)}
          src={item.icon}
          imgType="unknown"
          fallbackCls="p-4"
        />

        {item.vision && (
          <span className="pointer-events-none absolute top-[2%] left-[2%] size-[23%]">
            <ElementIcon type={item.vision} size="100%" />
          </span>
        )}
        {selectedAmount ? (
          <span className="absolute bottom-1 left-1 rounded bg-neutral-950 px-1 text-xs font-bold text-white">
            {selectedAmount}
          </span>
        ) : null}
        {item.vision && item.cons !== undefined && !selectedAmount && (
          <span className="absolute bottom-1 left-1 rounded bg-neutral-950 px-1 text-xs text-white">
            C{item.cons}
          </span>
        )}
      </div>
      {lightFooter ? (
        <div className="flex items-center justify-center gap-1 px-1 py-1 text-xs font-bold text-[#414958] tabular-nums sm:py-1.5 sm:text-sm">
          <span className="truncate">{item.name}</span>
          {item.level && (
            <span className="shrink-0">Lv. {splitLevel(item.level).bareLv}</span>
          )}
        </div>
      ) : (
        <p className="px-2 pt-1 rounded-b-lg text-sm truncate bg-secondary text-foreground font-bold text-center">
          {item.name}
        </p>
      )}
    </div>
  );
};

export const AppEntityOption = memo(AppEntityOptionCore);
