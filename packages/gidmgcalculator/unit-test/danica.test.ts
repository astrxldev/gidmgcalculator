import { Character, Teammate } from "@/models";
import { Team } from "@/logic/calculator";
import { gameData } from "@/server/game-data";
import type { AppCharacter, BonusSpec, TeammateWeapon } from "@/types";

const data = gameData.characters.find((c) => c.name === "Danica") as unknown as AppCharacter;
test.each([
  [0, 10, 0, 0],
  [2000, 1, 0, 110],
  [2000, 10, 0, 200],
  [2000, 10, 1, 400],
  [5000, 10, 0, 400],
  [5000, 10, 1, 800],
  [2000, 11, 0, 212],
])("Guard ATK %i level %i C%i", (atk, level, cons, expected) => {
  const ally = new Teammate(data.code, data, {} as TeammateWeapon);
  const state = ally.buffCtrls.find((ctrl) => ctrl.id === 101)!;
  expect(state.activated).toBe(true);
  state.inputs = [atk, level, cons];
  const team = new Team([ally]);
  const burst = ally.buffCtrls.find((ctrl) => ctrl.id === 2)!;
  const calc = team.member(ally).bonusCalc({ inputs: burst.inputs });
  expect(calc.makeBonus(burst.data.effects as BonusSpec).value).toBeCloseTo(expected);
  const anchor = ally.buffCtrls.find((ctrl) => ctrl.id === 102)!;
  for (const effect of anchor.data.effects as BonusSpec[]) expect(effect.target).toBeDefined();
});

test.each([[0, 1], [1, 2.2]])("Cleaner C%i scales Will to Purge", (cons, multiplier) => {
  const main = Object.create(Character.prototype, {
    data: { value: data },
    cons: { value: cons },
    finalTalentLv: { value: () => 10 },
  }) as Character;
  const calc = new Team([main]).member(main).bonusCalc();
  const effect = data.buffs!.find(b => b.id === 3)!.effects as BonusSpec;
  expect(effect.target).toEqual({ module: "id.1", path: "pct_" });
  expect(calc.makeBonus(effect).value).toBeCloseTo(70.27 * multiplier);
});
