import { useMemo, useState } from "react";
import { Modal } from "@/components/domain";

import type { AppCharacter, DbCharacter } from "@/types";

import { useStoreSnapshot } from "@/lib/dynamic-store";
import { getAppCharacter, getAppCharacters } from "@/services/app-data";
import { selectDbCharacters } from "@Store/userdbSlice";

// Component
import {
  AppEntityOptionModel,
  AppEntitySelect,
  AppEntitySelectProps,
} from "@/components/AppEntitySelect";
import { CharacterFilter, CharacterFilterState } from "./CharacterFilter";

export type TavernSelectedCharacter = {
  userData?: DbCharacter;
  data: AppCharacter;
};

type CharacterOption = AppEntityOptionModel & TavernSelectedCharacter;

export type TavernProps = Pick<
  AppEntitySelectProps,
  "hasMultipleMode" | "hasConfigStep" | "initialActiveCode"
> & {
  sourceType: "app" | "user" | "mixed";
  filter?: (character: CharacterOption) => boolean;
  onSelectCharacter: (character: TavernSelectedCharacter) => void;
  onClose: () => void;
};

const TavernHall = ({
  sourceType,
  filter: filterFn = () => true,
  onSelectCharacter,
  onClose,
  ...templateProps
}: TavernProps) => {
  const [filter, setFilter] = useState<CharacterFilterState>({
    elementTypes: [],
    weaponTypes: [],
    rarities: [],
  });

  const userChars = useStoreSnapshot(selectDbCharacters);

  const characterOptions = useMemo(() => {
    const options: CharacterOption[] = [];

    switch (sourceType) {
      case "app":
        for (const data of getAppCharacters()) {
          const option: CharacterOption = {
            name: data.name,
            beta: data.beta,
            icon: data.icon,
            rarity: data.rarity,
            vision: data.vision,
            code: data.code,
            data,
          };

          filterFn(option) && options.push(option);
        }
        break;
      case "user":
        for (const userChar of userChars) {
          const data = getAppCharacter(userChar.code);
          if (!data) continue;

          const option: CharacterOption = {
            name: data.name,
            beta: data.beta,
            icon: data.icon,
            rarity: data.rarity,
            vision: data.vision,
            code: data.code,
            cons: userChar.cons,
            level: userChar.level,
            data,
            userData: userChar,
          };

          filterFn(option) && options.push(option);
        }
        break;
      case "mixed":
        for (const data of getAppCharacters()) {
          const userChar = userChars.find((char) => char.code === data.code);
          const option: CharacterOption = {
            name: data.name,
            beta: data.beta,
            icon: data.icon,
            rarity: data.rarity,
            vision: data.vision,
            code: data.code,
            cons: userChar?.cons,
            level: userChar?.level,
            data,
            userData: userChar,
          };

          filterFn(option) && options.push(option);
        }
        break;
    }

    return options.sort((a, b) => a.name.localeCompare(b.name, "en"));
  }, []);

  const hiddenCodes = useMemo(() => {
    const newHiddenCodes = new Set<number>();
    const elementFiltered = filter.elementTypes.length !== 0;
    const weaponFiltered = filter.weaponTypes.length !== 0;
    const rarityFiltered = filter.rarities.length !== 0;

    characterOptions.forEach(({ data }) => {
      if (
        (elementFiltered && !filter.elementTypes.includes(data.vision)) ||
        (weaponFiltered && !filter.weaponTypes.includes(data.weaponType)) ||
        (rarityFiltered && !filter.rarities.includes(data.rarity))
      ) {
        newHiddenCodes.add(data.code);
      }
    });

    return newHiddenCodes;
  }, [filter, characterOptions]);

  return (
    <AppEntitySelect
      title="Tavern"
      data={characterOptions}
      hiddenCodes={hiddenCodes}
      emptyText="No characters found"
      hasSearch
      shouldHideSelected={templateProps.hasMultipleMode}
      renderFilter={() => <CharacterFilter filter={filter} onChange={setFilter} />}
      onChange={(character) => character && onSelectCharacter(character)}
      onClose={onClose}
      {...templateProps}
    />
  );
};

export const Tavern = Modal.coreWrap(TavernHall, { accessibleTitle: "Select a character", preset: "large" });
