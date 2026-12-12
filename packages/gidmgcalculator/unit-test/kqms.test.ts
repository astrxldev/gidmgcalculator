import { parseRolls, rollBase, rollCount } from "@/components/ArtifactCard/kqms";

test("KQMS averages follow artifact rarity", () => {
  expect(rollBase(5, "cRate_")).toBe(3.31);
  expect(rollBase(4, "cRate_")).toBe(2.65);
  expect(rollBase(3, "hp")).toBeUndefined();
  expect(rollCount(9.93, 3.31)).toBe(3);
  expect(rollCount(10, undefined)).toBe(0);
});

test("roll entry accepts counts and explicit formulas", () => {
  expect(parseRolls("3", 3.31)).toBe(9.93);
  expect(parseRolls("2x3.31%", 2.65)).toBe(6.62);
  expect(parseRolls("0", 2.65)).toBe(0);
  for (const text of ["", "-1", "2x", "2?3", "3.5", "2x0"]) {
    expect(parseRolls(text, 3.31)).toBeUndefined();
  }
});
