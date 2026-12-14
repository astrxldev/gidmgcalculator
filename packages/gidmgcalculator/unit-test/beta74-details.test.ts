import { describeBetaField } from "@/logic/calculator/calculateSetup/beta74Descriptions";
import { talentAttributes, betaDetails } from "@/components/AbilityLists/betaDetails";
import { classifications } from "@/logic/calculator/calculateSetup/beta74";
import { gameData } from "@/server/game-data";
import type { AppCharacter } from "@/types";

function character(name: string) {
  return gameData.characters.find((entry) => entry.name === name) as AppCharacter;
}

test.each(Object.keys(classifications))("%s has complete 7.4 details", (name) => {
  const base = character(name);
  const details = betaDetails(base, true);
  if (!base.beta) expect(betaDetails(base)).toBe(base);
  expect(details.passiveTalents).toHaveLength(4);
  expect(details.constellation).toHaveLength(6);
  for (const ability of [
    ...Object.values(details.activeTalents),
    ...details.passiveTalents,
    ...details.constellation,
  ]) {
    expect(ability.description).toBeTruthy();
    expect(ability.description).not.toMatch(/<br|<color|\{LINK|\\n/);
  }
  const attributes = talentAttributes(details)!;
  expect(attributes).toHaveLength(3);
  for (const rows of attributes) {
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect([1, 15]).toContain(row.values.length);
  }
});

test("beta characters use the snapshot automatically and released Ganyu stays separate", () => {
  const pingmo = talentAttributes(character("Pingmo"))!;
  expect(pingmo[1].find((row) => row.name === "CD")?.values).toEqual(["15s"]);
  const ganyu = character("Ganyu");
  expect(betaDetails(ganyu, true).constellation[3].description).toContain("15% every 3s");
  expect(talentAttributes(ganyu)).toBeUndefined();
});

test.each(["Anastasya", "Danica"])("%s uses released 7.3 data", (name) => {
  const data = character(name);
  expect(data.beta).toBeFalsy();
  expect(data.betaVersion).toBeUndefined();
  expect(betaDetails(data, true)).toBe(data);
  expect(data.passiveTalents).toHaveLength(4);
  expect(data.passiveTalents[2].name).toMatch(/^Stellar Jubilee:/);
  expect(talentAttributes(data)).toHaveLength(3);
  expect(data.constellation.every((entry) => entry.description)).toBe(true);
});

test("7.3 weapon refinements match the published ranks", () => {
  for (const [code, ranks] of [
    [254, "16|20|24|28|32"],
    [255, "20|25|30|35|40"],
    [256, "40|52|64|76|88"],
  ] as const) {
    const weapon = gameData.weapons.find((w) => w.code === code)!;
    expect(weapon.beta).toBeFalsy();
    expect(weapon.descriptions?.[0]).toContain(ranks);
  }
});

test.each(Object.keys(classifications))("%s quest explains its character effects", (name) => {
  const data = character(name);
  const text = describeBetaField(`quest${data.code}`, name);
  expect(text).toMatch(/Accord/);
  expect(text).toBe(betaDetails(data, true).passiveTalents[3].description);
});

test("7.4 input descriptions include values, conditions and dynamic weapon owners", () => {
  expect(describeBetaField("geoHP30", "Wielder Max HP")).toContain("40,000");
  expect(describeBetaField("melody132", "Adeptal Melody")).toContain("20s");
  expect(describeBetaField("sojourn", "Empyrean Sojourn")).toContain("30%");
  expect(describeBetaField("chance", "Subtle Foresight")).toContain("CRIT Rate");
});

test.each([57, 58])("released artifact set %i has named pieces", (code) => {
  const set = gameData.artifacts.find((entry) => entry.code === code)!;
  expect("beta" in set).toBe(false);
  for (const slot of ["flower", "plume", "sands", "goblet", "circlet"] as const)
    expect(set[slot]?.name.toLowerCase()).not.toBe(slot);
});
