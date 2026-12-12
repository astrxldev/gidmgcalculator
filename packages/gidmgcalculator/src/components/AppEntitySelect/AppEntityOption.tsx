import { characterRarityBackground, rarityBackground } from "@/lib/rarity";
import { memo } from "react";
import { Badge, clsx } from "@/components/domain";

import type { AppEntityOptionModel } from "./types";

import { ElementIcon } from "@/components/ElementIcon";
import { GenshinImage } from "@/components/GenshinImage";

type AppEntityOptionProps = {
  className?: string;
  imgCls?: string;
  viewed: boolean;
  item: AppEntityOptionModel;
  selectedAmount?: number;
};

const AppEntityOptionCore = ({
  className,
  imgCls,
  viewed,
  item,
  selectedAmount,
}: AppEntityOptionProps) => {
  return (
    <div title={item.name} className={clsx("rounded-lg cursor-pointer relative", className)}>
      <Badge active={item.beta} className="absolute -top-1 -left-1 z-10">
        BETA
      </Badge>

      <div
        className={clsx(
          "relative aspect-square overflow-hidden rounded-t-lg",
          item.vision ? characterRarityBackground(item.code, item.rarity) : rarityBackground(item.rarity),
        )}
      >
        <div
          data-viewed={viewed}
          className="size-full transition-opacity duration-400 opacity-0 data-[viewed=true]:opacity-100"
        >
          {viewed && (
            <GenshinImage
              className={clsx("size-full", item.vision ? "object-cover" : "object-contain", imgCls)}
              src={item.icon}
              imgType="unknown"
              fallbackCls="p-4"
            />
          )}
        </div>

        {selectedAmount ? (
          <p className="absolute bottom-0 right-1 text-foreground font-bold">{selectedAmount}</p>
        ) : null}
      </div>
      <p className="px-2 pt-1 rounded-b-lg text-sm truncate bg-secondary text-foreground font-bold text-center">
        {item.name}
      </p>

      {item.vision && viewed && (
        <div
          className={clsx(
            "absolute -top-1 -right-1 p-1 flex-center rounded-full bg-black ",
            item.cons !== undefined && "flex rounded-2xl pl-1.5",
          )}
        >
          {item.cons !== undefined && (
            <p className="mt-0.5 mr-1 text-sm font-semibold leading-none">C{item.cons}</p>
          )}
          <ElementIcon type={item.vision} />
        </div>
      )}
    </div>
  );
};

export const AppEntityOption = memo(AppEntityOptionCore, (prev, next) => {
  return prev.viewed === next.viewed && prev.selectedAmount === next.selectedAmount;
});
