import type { CalcAspect } from "@/logic/calculation";
import type { CalcResultItem } from "@/logic/calculator";
import type { AppCharacter, AppWeapon, NatureReaction } from "@/types";

import {
  NATURE_LUNAR_REACTIONS,
  NATURE_STELLAR_REACTIONS,
  NORMAL_ATTACKS,
  TRANSFORMATIVE_REACTIONS,
} from "@/constants/global";

export type TableCalcItemKey = {
  main: "NAs" | "ES" | "EB";
  subs: string[];
};

type TableWeaponKey = {
  main: "WP";
  subs: string[];
};

type TableExtraItemKey = {
  main: "EXTRA";
  subs: string[];
};

type TableReactionKey = {
  main: "RXN";
  subs: NatureReaction[];
};

export type TableKey = TableCalcItemKey | TableWeaponKey | TableReactionKey | TableExtraItemKey;

export function getTableKeys(
  calcList: AppCharacter["calcList"],
  weaponCalcItems?: AppWeapon["calcItems"],
  extraKeys?: string[],
): TableKey[] {
  const result: TableKey[] = [
    {
      main: "NAs",
      subs: NORMAL_ATTACKS.map((NA) => calcList[NA].map(({ name }) => name)).flat(),
    },
  ];

  for (const attPatt of ["ES", "EB"] as const) {
    result.push({
      main: attPatt,
      subs: calcList[attPatt].map(({ name }) => name),
    });
  }

  if (extraKeys) {
    result.push({
      main: "EXTRA",
      subs: extraKeys,
    });
  }

  result.push({
    main: "RXN" as const,
    subs: [...NATURE_STELLAR_REACTIONS, ...NATURE_LUNAR_REACTIONS, ...TRANSFORMATIVE_REACTIONS],
  });

  if (weaponCalcItems) {
    result.push({
      main: "WP",
      subs: weaponCalcItems.map((item) => item.name),
    });
  }

  return result;
}

export function displayResultItem(item: CalcResultItem): Record<CalcAspect, number[]> {
  if (item.type === "attack" || item.type === "reaction") {
    const parts = (aspect: CalcAspect) => {
      const values = item.results.map((result) => Math.round(result[aspect]));
      return values[0] ? values : [];
    };
    return { base: parts("base"), crit: parts("crit"), average: parts("average") };
  }
  const value = Math.round(item.result);
  const base = value ? [value] : [];
  return { base, crit: [], average: base };
}
