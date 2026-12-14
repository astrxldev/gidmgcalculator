import type { CalcAspect } from "@/logic/calculation";
import type { CalcResult, CalcResultItem } from "@/logic/calculator";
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
  results: readonly CalcResult[] = [],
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

  // Conditional talent hits can exist only in the calculated output of one setup.
  for (const group of result) {
    if (group.main !== "NAs" && group.main !== "ES" && group.main !== "EB") continue;
    const keys = new Set(group.subs);
    for (const output of results) {
      for (const name of output[group.main].keys()) keys.add(name);
    }
    group.subs = [...keys];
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

export const RESULT_ASPECTS = [
  { value: "base", label: "result.base" },
  { value: "crit", label: "result.crit" },
  { value: "average", label: "result.average" },
] as const;

export function resultParts(item: CalcResultItem | undefined, aspect: CalcAspect): number[] {
  if (!item) return [];
  // calcReaction uses zero as a placeholder when a reaction cannot crit.
  if (item.type === "reaction" && aspect === "crit" && item.cRate === 0) return [];
  if (item.type === "attack" || item.type === "reaction") {
    return item.results.map((result) => result[aspect]);
  }
  return aspect === "crit" ? [] : [item.result];
}

export function displayParts(parts: number[]) {
  return parts.map(Math.round);
}

export function comparisonPercent(baseline: number[], compared: number[]) {
  if (!baseline.length || !compared.length) return null;
  const sum = (parts: number[]) => parts.reduce((total, part) => total + part, 0);
  const base = sum(baseline);
  if (base <= 0) return null;
  const difference = sum(compared) - base;
  const percent = Math.round((Math.abs(difference) * 1000) / base) / 10;
  return Number.isFinite(percent) && percent > 0 ? Math.sign(difference) * percent : null;
}
