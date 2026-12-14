import type { CalcResultItem } from "@/logic/calculator";
import { comparisonPercent, displayParts, resultParts } from "@/components/FinalResultView/utils";

test("comparison uses all hits before rounding and preserves spreadsheet indexes", () => {
  expect(comparisonPercent([10, 20], [10, 35])).toBe(50);
  expect(comparisonPercent([1.4, 1.4], [0.7, 0.7])).toBe(-50);
  expect(displayParts([0, 12.6])).toEqual([0, 13]);
  expect(displayParts([0, 0])).toEqual([0, 0]);
});

test("missing, zero-baseline and non-finite comparisons have no percentage", () => {
  expect(comparisonPercent([10], resultParts(undefined, "crit"))).toBeNull();
  expect(comparisonPercent([], [10])).toBeNull();
  expect(comparisonPercent([0], [10])).toBeNull();
  expect(comparisonPercent([10], [NaN])).toBeNull();
  expect(comparisonPercent([10], [0])).toBe(-100);
  expect(comparisonPercent([10], [10])).toBeNull();
});

test("zero reaction damage is available but an impossible crit is absent", () => {
  const item: CalcResultItem = {
    type: "reaction",
    subType: "nature",
    attElmt: "pyro",
    bonusId: undefined,
    coefficient: 1,
    baseMult: 1,
    rxnBaseMult: 1,
    bonusMult: 1,
    flat: 0,
    elvMult: 1,
    rxnMult: 1,
    resMult: 0,
    cRate: 0,
    cDmg: 0,
    results: [{ base: 0, average: 0, crit: 0 }],
  };
  expect(resultParts(item, "average")).toEqual([0]);
  expect(resultParts(item, "crit")).toEqual([]);
  expect(resultParts({ ...item, cRate: 1 }, "crit")).toEqual([0]);
});
