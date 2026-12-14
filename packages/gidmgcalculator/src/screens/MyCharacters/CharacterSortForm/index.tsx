import { createSelector } from "@reduxjs/toolkit";
import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { CarouselSpace } from "@/components/domain";
import { Button } from "@/components/ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

import type { CharacterToBeSorted } from "./types";

import { useStoreSnapshot } from "@/lib/dynamic-store";
import { getAppCharacter } from "@/services/app-data";
import { splitLevel } from "@/utils/level.utils";
import { useDispatch } from "@Store/hooks";
import { selectDbCharacters, sortDbCharacters } from "@Store/userdbSlice";

import { DragAndDropList } from "./DragAndDropList";
import { MarkedList } from "./MarkedList";

const selectCharacterToBeSorted = createSelector(selectDbCharacters, (userChars) =>
  userChars.map<CharacterToBeSorted>((character, index) => {
    return {
      ...character,
      data: getAppCharacter(character.code),
      index,
    };
  }),
);

type CharacterSortFormProps = {
  id?: string;
  onClose: () => void;
};

export function CharacterSortForm({ id, onClose }: CharacterSortFormProps) {
  const dispatch = useDispatch();
  const toBeSorted = useStoreSnapshot(selectCharacterToBeSorted);

  const [list, setList] = useState(toBeSorted);
  const [inMarkingMode, setInMarkingMode] = useState(false);

  const handleSortByName = () => {
    setList((prev) => {
      const newList = [...prev];
      newList.sort((a, b) => a.data.name.localeCompare(b.data.name));

      return newList;
    });
  };

  const handleSortByLevel = () => {
    setList((prev) => {
      const newList = [...prev];

      return newList.sort((a, b) => {
        const { bareLv: lvA, ascension: ascA } = splitLevel(a.level);
        const { bareLv: lvB, ascension: ascB } = splitLevel(b.level);

        return lvA !== lvB ? lvB - lvA : ascA - ascB;
      });
    });
  };

  const handleSortByRarity = () => {
    setList((prev) => {
      return [...prev].sort((a, b) => b.data.rarity - a.data.rarity);
    });
  };

  const handleSubmit = () => {
    dispatch(sortDbCharacters(list.map(({ index }) => index)));
    onClose();
  };

  const quickSortOptions = [
    {
      label: "By name",
      onSelect: handleSortByName,
    },
    {
      label: "By level",
      onSelect: handleSortByLevel,
    },
    {
      label: "By rarity",
      onSelect: handleSortByRarity,
    },
  ];

  return (
    <form
      id={id}
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
    >
      <div className="h-8 flex justify-between">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <span>Quick sort</span>
              <ChevronDownIcon className="text-sm" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="flex flex-col gap-1">
            {quickSortOptions.map(({ label, onSelect }, i) => {
              return (
                <Button variant="ghost" key={i} onClick={onSelect}>
                  {label}
                </Button>
              );
            })}
          </PopoverContent>
        </Popover>

        <div className="flex items-center">
          <span>Mode</span>
          <div className="w-30 px-2 select-none">
            <div className="h-8" onClick={() => setInMarkingMode(!inMarkingMode)}>
              <CarouselSpace
                className="text-center cursor-default bg-popover rounded"
                current={inMarkingMode ? 1 : 0}
              >
                <p className="h-full flex-center">Drag & drop</p>
                <p className="h-full flex-center">Mark order</p>
              </CarouselSpace>
            </div>
          </div>
        </div>
      </div>

      <div className="custom-scrollbar h-[60vh]">
        {inMarkingMode ? (
          <MarkedList characters={list} onChange={setList} />
        ) : (
          <DragAndDropList characters={list} onChange={setList} />
        )}
      </div>
    </form>
  );
}
