import { Button as UiButton } from "@/components/ui/button";
import { useRef, useState } from "react";
import { MinusIcon } from "lucide-react";
import { cn, ItemCase } from "@/components/domain";

import type { AppArtifact, AppWeapon, RawItem, RawWeapon } from "@/types";

import { isWeapon } from "@/logic/entity.logic";
import { getAppArtifact, getAppWeapon } from "@/services/app-data";

// Component
import { ItemThumbnail, type ItemThumbProps } from "../ItemThumbnail";
import { Pagination } from "./Pagination";

export type ItemOption<
  T extends RawItem,
  U = T extends RawWeapon ? AppWeapon : AppArtifact,
> = ItemThumbProps["item"] & {
  userData: T;
  data: U;
};

export type InventoryRackProps<
  T extends RawItem,
  U = T extends RawWeapon ? AppWeapon : AppArtifact,
> = {
  itemCls?: string;
  emptyText?: string;
  activeId?: number;
  selectedIds?: Set<PropertyKey>;
  /** Default 60 */
  pageSize?: number;
  data: T[];
  onUnselectItem?: (item: ItemOption<NoInfer<T>, U>) => void;
  onChangeItem?: (item: ItemOption<NoInfer<T>, U>) => void;
};

export function InventoryRack<
  T extends RawItem,
  U = T extends RawWeapon ? AppWeapon : AppArtifact,
>({
  data,
  itemCls,
  emptyText = "No data",
  activeId,
  selectedIds,
  pageSize = 60,
  onUnselectItem,
  onChangeItem,
}: InventoryRackProps<T, U>): React.JSX.Element {
  const [pageIndex, setPageIndex] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);

  const firstItemIndex = pageSize * pageIndex;
  const nextFirstItemIndex = firstItemIndex + pageSize;

  const resetScroll = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  const handlePageIndexChange = (pageIndex: number) => {
    setPageIndex(pageIndex);
    resetScroll();
  };

  const toItemOption = (item: T): ItemOption<T, U> => {
    if (isWeapon(item)) {
      const data = getAppWeapon(item.code)!;

      return {
        icon: data.icon,
        rarity: data.rarity,
        level: item.level,
        refi: item.refi,
        owner: item.owner,
        userData: item,
        data: data as U,
      };
    }

    const data = getAppArtifact(item.code)!;

    return {
      icon: data[item.type].icon,
      rarity: item.rarity,
      level: item.level,
      owner: item.owner,
      userData: item,
      data: data as U,
    };
  };

  const renderItem = (item: T) => {
    const option = toItemOption(item);

    return (
      <>
        {selectedIds?.has(item.ID) && (
          <UiButton
            variant="ghost"
            className="absolute z-10 top-1 left-1 w-8 h-8 flex-center"
            onClick={() => onUnselectItem?.(option)}
          >
            <MinusIcon />
          </UiButton>
        )}
        <ItemCase selected={item.ID === activeId} onClick={() => onChangeItem?.(option)}>
          {(className, imgCls) => (
            <ItemThumbnail className={className} imgCls={imgCls} item={option} />
          )}
        </ItemCase>
      </>
    );
  };

  return (
    <div className="w-full min-w-84 flex flex-col overflow-hidden">
      <div ref={scrollRef} className="grow custom-scrollbar overflow-x-hidden xm:pr-2">
        <div className="flex flex-wrap peer">
          {data.map((dataItem, index) => {
            const isOnPage = index >= firstItemIndex && index < nextFirstItemIndex;

            return (
              <div
                key={dataItem.ID}
                className={cn("p-2 relative", itemCls)}
                hidden={!isOnPage}
                data-index={index}
              >
                {isOnPage && renderItem(dataItem)}
              </div>
            );
          })}
        </div>

        <p className="py-4 text-muted-foreground text-lg text-center peer-has-[>:not([hidden])]:hidden">
          {emptyText}
        </p>
      </div>

      {data.length !== 0 && (
        <Pagination
          className="mt-3 pl-2 pr-4"
          total={data.length}
          pageIndex={pageIndex}
          pageSize={pageSize}
          onChange={handlePageIndexChange}
        />
      )}
    </div>
  );
}
