import { makeTalentItemCalc } from "@/logic/calculation/makeTalentItemCalc";
import type { Character, Target } from "@/models";
import type { AppCharacter } from "@/types";
import { gameData } from "@/server/game-data";

// Lunaris 7.2.54, en/char/10000147.json and 10000149.json
const characters = gameData.characters as unknown as AppCharacter[];

test("Danica uses both published shield terms at skill level 10", () => {
  const data = characters.find(c => c.name === "Danica")!;
  const performer = {
    data,
    finalTalentLv: () => 10,
    attkBonusCtrl: { get: () => 0 },
    getAttr: (key: string) => key === "atk" ? 2000 : 0,
  } as unknown as Character;
  const calc = makeTalentItemCalc(performer, {} as Target, "ES", {
    scale: 2, flatFactorScale: 2, basedOn: "atk", attPatt: "ES",
  });
  const shield = data.calcList.ES.find(item => item.type === "shield")!;
  expect(calc.calcOtherItem(shield).result).toBeCloseTo(11625.41);
});

test("Anastasya uses the revised C2 Honor bonus and level 10 Stellar-Conduct hit", () => {
  const data = characters.find(c => c.name === "Anastasya")!;
  expect(data.buffs?.find(buff => buff.id === 4)?.effects).toMatchObject({ value: 25 });
  const hit = data.calcList.ES.find(item => item.name === "1-Hit SC")!;
  expect(hit.factor).toHaveProperty("levels.9", 78.01);
});
